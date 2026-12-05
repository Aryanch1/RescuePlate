package com.aryanmouli.rescueplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Calls Google Gemini (gemini-3.5-flash-lite) through the OpenAI-compatible
 * endpoint, asking for a surplus food listing draft as strict JSON.
 *
 * <p>The API key comes from the GEMINI_API_KEY environment variable only —
 * it never appears in code, the repo, or the app, and it is never logged.
 * When no key is set, or the call fails, the caller falls back to the
 * rule-based demo writer instead of failing the request.
 */
@Service
public class GeminiClient {

  private static final String WRITE_SYSTEM_PROMPT =
      "You write a clear surplus food listing for a neighbourhood rescue board. "
          + "Reply with ONLY a JSON object, no markdown fences, no extra text, with exactly these fields: "
          + "title (short, like 'Bakery Surprise Bag'), contents (one or two plain sentences describing the food, "
          + "saying the exact mix can vary), category (exactly one of Bakery, Produce, Cafe, Grocery, Deli, Sweets), "
          + "suggestedPrice (a number, about one third of full value), suggestedOriginalValue (a number), "
          + "pickupEnd (24 hour time like 20:00, from the notes, else 20:00), bags (an integer 1 to 10). "
          + "Use ONLY the food and time in the notes. Never invent a shop name, an allergen claim, or a use by date.";

  private final String apiKey;
  private final String model;
  private final String baseUrl;
  private final HttpClient http;
  private final ObjectMapper mapper;

  // @Autowired is required: the class also has a package-private
  // 5-arg constructor (used by unit tests), so without it Spring
  // falls back to looking for a no-arg constructor and boot fails.
  @Autowired
  public GeminiClient(
      @Value("${rescueplate.gemini.api-key:}") String apiKey,
      @Value("${rescueplate.gemini.model:gemini-3.5-flash-lite}") String model,
      @Value("${rescueplate.gemini.base-url:https://generativelanguage.googleapis.com/v1beta/openai/}")
          String baseUrl) {
    this(apiKey, model, baseUrl, HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build(),
        new ObjectMapper());
  }

  GeminiClient(String apiKey, String model, String baseUrl, HttpClient http, ObjectMapper mapper) {
    this.apiKey = apiKey == null ? "" : apiKey.trim();
    this.model = model;
    this.baseUrl = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
    this.http = http;
    this.mapper = mapper;
  }

  public boolean isConfigured() {
    return !apiKey.isBlank();
  }

  public RescuePlateDtos.ListingDraft write(RescuePlateDtos.WriteRequest req) throws Exception {
    if (!isConfigured()) {
      throw new IllegalStateException("GEMINI_API_KEY is not set");
    }
    String notes = req.notes() == null ? "" : req.notes().trim();
    if (notes.isBlank()) {
      throw new IllegalStateException("Empty notes");
    }
    String json = chat(WRITE_SYSTEM_PROMPT, "Shop notes: " + notes);
    JsonNode data = mapper.readTree(json);
    String title = data.path("title").asText("");
    String contents = data.path("contents").asText("");
    String category = data.path("category").asText("Bakery").trim();
    if (!List.of("Bakery", "Produce", "Cafe", "Grocery", "Deli", "Sweets").contains(category)) category = "Bakery";
    double price = data.path("suggestedPrice").asDouble(0);
    double original = data.path("suggestedOriginalValue").asDouble(0);
    String pickupEnd = data.path("pickupEnd").asText("20:00");
    if (!pickupEnd.matches("\\d{2}:\\d{2}")) pickupEnd = "20:00";
    int bags = Math.max(1, Math.min(10, data.path("bags").asInt(1)));
    if (title.isBlank() || contents.isBlank() || price <= 0 || original < price) {
      throw new IllegalStateException("Gemini returned an incomplete listing draft");
    }
    return new RescuePlateDtos.ListingDraft(title, contents, category, price, original, pickupEnd, bags);
  }

  private String chat(String systemPrompt, String userText) throws Exception {
    String body = mapper.writeValueAsString(new ChatRequest(
        model,
        List.of(
            new ChatMessage("system", systemPrompt),
            new ChatMessage("user", userText)),
        0.3));
    HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create(baseUrl + "chat/completions"))
        .header("Content-Type", "application/json")
        .header("Authorization", "Bearer " + apiKey)
        .timeout(Duration.ofSeconds(30))
        .POST(HttpRequest.BodyPublishers.ofString(body))
        .build();
    HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() < 200 || response.statusCode() >= 300) {
      throw new IllegalStateException("Gemini returned HTTP " + response.statusCode());
    }
    JsonNode root = mapper.readTree(response.body());
    JsonNode content = root.path("choices").path(0).path("message").path("content");
    if (!content.isTextual()) {
      throw new IllegalStateException("Gemini returned no text content");
    }
    String json = content.asText().trim();
    if (json.startsWith("```")) {
      json = json.replaceFirst("(?s)^```(?:json)?\\s*", "").replaceFirst("(?s)\\s*```$", "");
    }
    return json;
  }

  private record ChatRequest(String model, List<ChatMessage> messages, double temperature) {}

  private record ChatMessage(String role, String content) {}
}
