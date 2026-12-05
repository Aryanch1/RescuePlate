package com.aryanmouli.rescueplate;

import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Rule-based listing writer — the honest demo engine behind POST
 * /api/write. It turns a shop's rough notes ("6 croissants, 2 loaves,
 * pick up by 8") into a clear listing draft: a category guessed from
 * food keywords, an item count with the pickup time stripped out, a
 * rescue price at about a third of full value, and a pickup deadline.
 * It never invents a shop name, an allergen claim, or a date the notes
 * did not give. Pure Java, no Spring, so the app's on-device demo
 * engine (lib/logic.ts) mirrors these exact rules.
 */
public class ListingWriter {

  private record Rule(List<String> words, String category, double itemValue) {}

  private static final List<Rule> RULES = List.of(
      new Rule(List.of("croissant", "loaf", "loaves", "bread", "roll", "bagel", "pastry", "pastries", "bun"), "Bakery", 2.6),
      new Rule(List.of("veg", "vegetable", "fruit", "apple", "banana", "salad", "tomato", "potato", "greens"), "Produce", 1.9),
      new Rule(List.of("coffee", "muffin", "cafe", "espresso", "latte"), "Cafe", 3.2),
      new Rule(List.of("yogurt", "yoghurt", "cheese", "milk", "pantry", "grocery", "ready meal"), "Grocery", 3.4),
      new Rule(List.of("hummus", "olive", "deli", "sandwich", "flatbread", "soup"), "Deli", 3.6),
      new Rule(List.of("cake", "tart", "doughnut", "donut", "cookie", "sweet", "chocolate"), "Sweets", 2.9));

  private static final Pattern TIME_PATTERN =
      Pattern.compile("(?:by|until|before)\\s*(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)?", Pattern.CASE_INSENSITIVE);
  private static final Pattern NUMBER_PATTERN = Pattern.compile("\\d+");

  public String detectCategory(String text) {
    String t = text == null ? "" : text.toLowerCase(Locale.ROOT);
    String best = "Bakery";
    int bestHits = 0;
    for (Rule rule : RULES) {
      int hits = 0;
      for (String w : rule.words()) {
        if (t.contains(w)) hits++;
      }
      if (hits > bestHits) {
        bestHits = hits;
        best = rule.category();
      }
    }
    return best;
  }

  public String parsePickupEnd(String text) {
    if (text == null) return "20:00";
    Matcher m = TIME_PATTERN.matcher(text);
    if (!m.find()) return "20:00";
    int h = Integer.parseInt(m.group(1));
    int mins = m.group(2) == null ? 0 : Integer.parseInt(m.group(2));
    String ampm = m.group(3) == null ? "" : m.group(3).toLowerCase(Locale.ROOT);
    if (ampm.equals("pm") && h < 12) h += 12;
    if (ampm.equals("am") && h == 12) h = 0;
    if (ampm.isEmpty() && h >= 1 && h <= 9) h += 12; // "by 8" for a food shop means 8 in the evening
    return String.format("%02d:%02d", Math.min(23, h), mins);
  }

  public int countItems(String text) {
    if (text == null) return 4;
    String withoutTime = TIME_PATTERN.matcher(text).replaceAll(" ");
    Matcher m = NUMBER_PATTERN.matcher(withoutTime);
    int sum = 0;
    boolean any = false;
    while (m.find()) {
      int n = Integer.parseInt(m.group());
      if (n >= 1 && n <= 60) {
        sum += n;
        any = true;
      }
    }
    return any ? sum : 4;
  }

  public RescuePlateDtos.ListingDraft write(String notes) {
    String clean = notes == null ? "" : notes.trim();
    String category = detectCategory(clean);
    int items = Math.max(1, countItems(clean));
    double itemValue = RULES.stream()
        .filter(r -> r.category().equals(category)).findFirst().map(Rule::itemValue).orElse(2.6);
    double original = Math.round(items * itemValue * 100.0) / 100.0;
    double price = Math.max(2.99, Math.round(original * 0.33 * 100.0) / 100.0);
    String contents = clean.isEmpty()
        ? "A surprise bag of todays surplus food, packed fresh for pickup. The exact mix can vary."
        : "Surplus from today, packed fresh for pickup: "
            + Character.toLowerCase(clean.charAt(0)) + clean.substring(1)
            + ". Packed as one surprise bag, so the exact mix can vary.";
    int bags = Math.max(1, Math.min(10, (int) Math.round(items / 3.0)));
    return new RescuePlateDtos.ListingDraft(
        category + " Surprise Bag", contents, category, price, original, parsePickupEnd(clean), bags);
  }
}
