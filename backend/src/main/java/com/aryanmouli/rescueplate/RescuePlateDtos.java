package com.aryanmouli.rescueplate;

import java.util.List;

/** Request and response records for the RescuePlate endpoints. */
public final class RescuePlateDtos {
  private RescuePlateDtos() {}

  public record WriteRequest(String notes) {}

  public record ListingDraft(
      String title, String contents, String category, double suggestedPrice,
      double suggestedOriginalValue, String pickupEnd, int bags) {}

  public record WriteResponse(ListingDraft draft, String source) {}

  public record ReservationSlice(double price, double originalValue, double kgEstimate, String status) {}

  public record ImpactRequest(List<ReservationSlice> reservations) {}

  public record Impact(int mealsRescued, double moneySaved, double kgSaved, int bagsRescued) {}

  public record ImpactResponse(Impact impact, String source) {}

  public record MatchRequest(String category, String query, List<ListingSlice> listings) {}

  public record ListingSlice(
      String id, String shop, String title, String contents, String category,
      double price, double distanceKm, int bagsLeft) {}

  public record MatchResponse(List<ListingSlice> matches, String source) {}
}
