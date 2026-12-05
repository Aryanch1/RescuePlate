package com.aryanmouli.rescueplate;

import java.util.List;
import java.util.Locale;

/**
 * Computes rescue impact and matches listings to a category or craving.
 * Pure Java, no Spring, mirrored by the app's on-device demo engine.
 *
 * <p>Impact rules: only reservations with status "reserved" or
 * "pickedup" count (cancelled bags went back on the board). Meals are
 * estimated at two meals per kilogram of food saved. Money saved is
 * full value minus the rescue price, never below zero per bag.
 */
public class ImpactCalculator {

  public RescuePlateDtos.Impact compute(List<RescuePlateDtos.ReservationSlice> reservations) {
    if (reservations == null) {
      return new RescuePlateDtos.Impact(0, 0.0, 0.0, 0);
    }
    double kg = 0;
    double saved = 0;
    int bags = 0;
    for (RescuePlateDtos.ReservationSlice r : reservations) {
      if (r == null || r.status() == null) continue;
      String status = r.status().toLowerCase(Locale.ROOT);
      if (!status.equals("reserved") && !status.equals("pickedup")) continue;
      kg += Math.max(0, r.kgEstimate());
      saved += Math.max(0, r.originalValue() - r.price());
      bags++;
    }
    return new RescuePlateDtos.Impact(
        (int) Math.round(kg * 2),
        Math.round(saved * 100.0) / 100.0,
        Math.round(kg * 10.0) / 10.0,
        bags);
  }

  public List<RescuePlateDtos.ListingSlice> match(
      List<RescuePlateDtos.ListingSlice> listings, String category, String query) {
    if (listings == null) return List.of();
    String cat = category == null ? "" : category.trim();
    String q = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
    return listings.stream()
        .filter(l -> l != null && l.bagsLeft() > 0)
        .filter(l -> cat.isEmpty() || cat.equalsIgnoreCase("All") || l.category().equalsIgnoreCase(cat))
        .filter(l -> q.isEmpty()
            || (l.shop() + " " + l.title() + " " + l.contents() + " " + l.category())
                .toLowerCase(Locale.ROOT).contains(q))
        .sorted((a, b) -> Double.compare(a.distanceKm(), b.distanceKm()))
        .toList();
  }
}
