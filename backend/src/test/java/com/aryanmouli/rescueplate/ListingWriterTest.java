package com.aryanmouli.rescueplate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class ListingWriterTest {
  private final ListingWriter writer = new ListingWriter();

  @Test
  void bakeryNotesBecomeBakeryDraft() {
    var draft = writer.write("6 croissants, 2 loaves, pick up by 8");
    assertEquals("Bakery", draft.category());
    assertEquals("Bakery Surprise Bag", draft.title());
  }

  @Test
  void pickupTimeIsNotCountedAsItems() {
    assertEquals(8, writer.countItems("6 croissants, 2 loaves, pick up by 8"));
  }

  @Test
  void eveningHourIsParsedFromByEight() {
    assertEquals("20:00", writer.parsePickupEnd("6 croissants, pick up by 8"));
  }

  @Test
  void explicitPmTimeIsRespected() {
    assertEquals("19:30", writer.parsePickupEnd("5 cakes, pick up by 7:30 pm"));
  }

  @Test
  void missingTimeDefaultsToEightPm() {
    assertEquals("20:00", writer.parsePickupEnd("some bread"));
  }

  @Test
  void groceryKeywordsWinForYogurtAndCheese() {
    assertEquals("Grocery", writer.detectCategory("3 yogurts and cheese"));
  }

  @Test
  void sweetsKeywordsWinForCake() {
    assertEquals("Sweets", writer.detectCategory("5 cakes and 4 tarts"));
  }

  @Test
  void priceIsAboutAThirdOfFullValueAndNeverBelowFloor() {
    var draft = writer.write("6 croissants, 2 loaves, pick up by 8");
    assertEquals(20.8, draft.suggestedOriginalValue(), 0.001);
    assertTrue(draft.suggestedPrice() >= 2.99);
    assertTrue(draft.suggestedPrice() < draft.suggestedOriginalValue());
  }

  @Test
  void emptyNotesGiveSafeDefaultDraft() {
    var draft = writer.write("");
    assertEquals("Bakery", draft.category());
    assertTrue(draft.bags() >= 1);
    assertTrue(draft.contents().contains("surprise"));
  }

  @Test
  void contentsEchoTheNotes() {
    var draft = writer.write("4 muffins left");
    assertTrue(draft.contents().contains("muffins"));
  }
}
