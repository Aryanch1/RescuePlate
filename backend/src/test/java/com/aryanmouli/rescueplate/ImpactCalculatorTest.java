package com.aryanmouli.rescueplate;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.Test;

class ImpactCalculatorTest {
  private final ImpactCalculator calc = new ImpactCalculator();

  private RescuePlateDtos.ReservationSlice slice(double price, double original, double kg, String status) {
    return new RescuePlateDtos.ReservationSlice(price, original, kg, status);
  }

  private RescuePlateDtos.ListingSlice listing(String id, String category, double km, int bags) {
    return new RescuePlateDtos.ListingSlice(id, "Shop " + id, category + " Bag", "tasty " + category, category, 4.99, km, bags);
  }

  @Test
  void emptyImpactIsZero() {
    var impact = calc.compute(List.of());
    assertEquals(0, impact.mealsRescued());
    assertEquals(0, impact.bagsRescued());
  }

  @Test
  void nullImpactIsZero() {
    assertEquals(0.0, calc.compute(null).kgSaved());
  }

  @Test
  void reservedBagCountsMealsAndSavings() {
    var impact = calc.compute(List.of(slice(4.99, 15.0, 1.2, "reserved")));
    assertEquals(1, impact.bagsRescued());
    assertEquals(2, impact.mealsRescued()); // 1.2 kg * 2, rounded
    assertEquals(10.01, impact.moneySaved(), 0.001);
    assertEquals(1.2, impact.kgSaved(), 0.001);
  }

  @Test
  void cancelledBagDoesNotCount() {
    var impact = calc.compute(List.of(slice(4.99, 15.0, 1.2, "cancelled")));
    assertEquals(0, impact.bagsRescued());
    assertEquals(0.0, impact.moneySaved());
  }

  @Test
  void savingsNeverGoNegative() {
    var impact = calc.compute(List.of(slice(20.0, 15.0, 1.0, "pickedup")));
    assertEquals(0.0, impact.moneySaved());
    assertEquals(1, impact.bagsRescued());
  }

  @Test
  void matchFiltersCategoryAndSortsByDistance() {
    var all = List.of(listing("a", "Bakery", 2.0, 3), listing("b", "Bakery", 0.5, 2), listing("c", "Cafe", 0.2, 4));
    var out = calc.match(all, "Bakery", "");
    assertEquals(2, out.size());
    assertEquals("b", out.get(0).id());
  }

  @Test
  void matchDropsSoldOutAndMatchesQuery() {
    var all = List.of(listing("a", "Bakery", 1.0, 0), listing("b", "Bakery", 1.5, 2));
    var out = calc.match(all, "All", "bakery");
    assertEquals(1, out.size());
    assertEquals("b", out.get(0).id());
  }

  @Test
  void matchWithNullListingsIsEmpty() {
    assertEquals(0, calc.match(null, "All", "").size());
  }
}
