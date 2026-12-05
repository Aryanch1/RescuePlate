package com.aryanmouli.rescueplate;

import java.util.List;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * RescuePlate endpoints. POST /api/write answers with a live Gemini
 * listing draft when GEMINI_API_KEY is set, and with the honest
 * rule-based demo draft otherwise. POST /api/impact and POST /api/match
 * are pure computation and always answer from the local rules — the
 * response says which mode answered (source "live" or "demo").
 */
@RestController
public class RescuePlateController {

  private final GeminiClient gemini;
  private final ListingWriter writer;
  private final ImpactCalculator calculator;

  public RescuePlateController(GeminiClient gemini, ListingWriter writer, ImpactCalculator calculator) {
    this.gemini = gemini;
    this.writer = writer;
    this.calculator = calculator;
  }

  @GetMapping({"/health", "/api/health"})
  public Map<String, String> health() {
    return Map.of("status", "ok", "app", "rescueplate");
  }

  @PostMapping(value = "/api/write", consumes = MediaType.APPLICATION_JSON_VALUE)
  public RescuePlateDtos.WriteResponse write(@RequestBody(required = false) RescuePlateDtos.WriteRequest request) {
    String notes = request == null ? null : request.notes();
    if (notes == null || notes.isBlank()) {
      return new RescuePlateDtos.WriteResponse(writer.write(""), "demo");
    }
    if (gemini.isConfigured()) {
      try {
        return new RescuePlateDtos.WriteResponse(gemini.write(request), "live");
      } catch (Exception e) {
        // Live failed — fall through to the demo writer, never fail the request.
      }
    }
    return new RescuePlateDtos.WriteResponse(writer.write(notes), "demo");
  }

  @PostMapping(value = "/api/impact", consumes = MediaType.APPLICATION_JSON_VALUE)
  public RescuePlateDtos.ImpactResponse impact(@RequestBody(required = false) RescuePlateDtos.ImpactRequest request) {
    List<RescuePlateDtos.ReservationSlice> reservations = request == null ? null : request.reservations();
    return new RescuePlateDtos.ImpactResponse(calculator.compute(reservations), "demo");
  }

  @PostMapping(value = "/api/match", consumes = MediaType.APPLICATION_JSON_VALUE)
  public RescuePlateDtos.MatchResponse match(@RequestBody(required = false) RescuePlateDtos.MatchRequest request) {
    if (request == null) {
      return new RescuePlateDtos.MatchResponse(List.of(), "demo");
    }
    return new RescuePlateDtos.MatchResponse(
        calculator.match(request.listings(), request.category(), request.query()), "demo");
  }
}
