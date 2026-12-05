package com.aryanmouli.rescueplate;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.http.HttpClient;
import java.util.List;
import org.junit.jupiter.api.Test;

class RescuePlateControllerTest {
  private RescuePlateController controller() {
    var gemini = new GeminiClient("", "gemini-3.5-flash-lite",
        "https://generativelanguage.googleapis.com/v1beta/openai/", HttpClient.newHttpClient(), new ObjectMapper());
    return new RescuePlateController(gemini, new ListingWriter(), new ImpactCalculator());
  }

  @Test
  void healthReportsOk() {
    assertEquals("ok", controller().health().get("status"));
    assertEquals("rescueplate", controller().health().get("app"));
  }

  @Test
  void writeFallsBackToDemoWithoutKey() {
    var res = controller().write(new RescuePlateDtos.WriteRequest("6 croissants, 2 loaves, pick up by 8"));
    assertEquals("demo", res.source());
    assertEquals("Bakery", res.draft().category());
    assertEquals("20:00", res.draft().pickupEnd());
  }

  @Test
  void writeWithBlankNotesStillAnswers() {
    var res = controller().write(new RescuePlateDtos.WriteRequest("  "));
    assertEquals("demo", res.source());
  }

  @Test
  void impactEndpointComputes() {
    var res = controller().impact(new RescuePlateDtos.ImpactRequest(List.of(
        new RescuePlateDtos.ReservationSlice(5.49, 16.5, 2.4, "pickedup"))));
    assertEquals(5, res.impact().mealsRescued());
    assertEquals(11.01, res.impact().moneySaved(), 0.001);
  }

  @Test
  void matchEndpointFilters() {
    var listing = new RescuePlateDtos.ListingSlice("x", "Green Grocer", "Veg Box", "fresh veg", "Produce", 5.49, 0.8, 3);
    var res = controller().match(new RescuePlateDtos.MatchRequest("Produce", "veg", List.of(listing)));
    assertEquals(1, res.matches().size());
  }
}
