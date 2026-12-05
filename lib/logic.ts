import type { Category, Impact, Listing, ListingDraft, Reservation } from './types';
import { CATEGORIES } from './types';
/**
 * RescuePlate on-device demo engine. Mirrors the Java backend rules in
 * backend/ (ListingWriter + ImpactCalculator) so the app works fully
 * offline and demo output is honest, labelled DEMO, and never invents
 * shop names, allergens or dates the user did not give.
 */
const KEYWORDS: { words: string[]; category: Category; itemValue: number }[] = [
  { words: ['croissant', 'loaf', 'loaves', 'bread', 'roll', 'bagel', 'pastry', 'pastries', 'bun'], category: 'Bakery', itemValue: 2.6 },
  { words: ['veg', 'vegetable', 'fruit', 'apple', 'banana', 'salad', 'tomato', 'potato', 'greens'], category: 'Produce', itemValue: 1.9 },
  { words: ['coffee', 'muffin', 'cafe', 'espresso', 'latte'], category: 'Cafe', itemValue: 3.2 },
  { words: ['yogurt', 'yoghurt', 'cheese', 'milk', 'pantry', 'grocery', 'ready meal'], category: 'Grocery', itemValue: 3.4 },
  { words: ['hummus', 'olive', 'deli', 'sandwich', 'flatbread', 'soup'], category: 'Deli', itemValue: 3.6 },
  { words: ['cake', 'tart', 'doughnut', 'donut', 'cookie', 'sweet', 'chocolate'], category: 'Sweets', itemValue: 2.9 },
];
export function detectCategory(text: string): Category {
  const t = text.toLowerCase();
  let best: Category = 'Bakery'; let bestHits = 0;
  for (const k of KEYWORDS) {
    const hits = k.words.filter((w) => t.includes(w)).length;
    if (hits > bestHits) { bestHits = hits; best = k.category; }
  }
  return best;
}
export function parsePickupEnd(text: string): string {
  const t = text.toLowerCase();
  const m = t.match(/(?:by|until|before)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (!m) return '20:00';
  let h = parseInt(m[1], 10); const mins = m[2] ? parseInt(m[2], 10) : 0;
  if (m[3] === 'pm' && h < 12) h += 12;
  if (m[3] === 'am' && h === 12) h = 0;
  if (!m[3] && h >= 1 && h <= 9) h += 12; // "by 8" for a food shop means 8 in the evening
  return `${String(Math.min(23, h)).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}
export function countItems(text: string): number {
  // Strip the pickup time first so its numbers are never counted as items.
  const withoutTime = text.replace(/(by|until|before)\s*\d{1,2}(:\d{2})?\s*(am|pm)?/i, ' ');
  const matches = withoutTime.match(/\d+/g);
  if (!matches) return 4;
  const nums = matches.map((x) => parseInt(x, 10)).filter((n) => n >= 1 && n <= 60);
  if (nums.length === 0) return 4;
  return nums.reduce((a, b) => a + b, 0);
}
function titleCase(s: string): string { return s.replace(/\b\w/g, (c) => c.toUpperCase()); }
export function writeListing(notes: string): ListingDraft {
  const clean = (notes ?? '').trim();
  const category = detectCategory(clean);
  const items = Math.max(1, countItems(clean));
  const rule = KEYWORDS.find((k) => k.category === category) ?? KEYWORDS[0];
  const original = Math.round(items * rule.itemValue * 100) / 100;
  const price = Math.max(2.99, Math.round(original * 0.33 * 100) / 100);
  const pickupEnd = parsePickupEnd(clean);
  const contents = clean.length > 0
    ? `Surplus from today, packed fresh for pickup: ${clean.charAt(0).toLowerCase()}${clean.slice(1)}. Packed as one surprise bag, so the exact mix can vary.`
    : 'A surprise bag of todays surplus food, packed fresh for pickup. The exact mix can vary.';
  return {
    title: `${titleCase(category)} Surprise Bag`,
    contents,
    category,
    suggestedPrice: price,
    suggestedOriginalValue: original,
    pickupEnd,
    bags: Math.max(1, Math.min(10, Math.round(items / 3))),
  };
}
export function computeImpact(reservations: Reservation[]): Impact {
  const done = reservations.filter((r) => r.status === 'reserved' || r.status === 'pickedup');
  const kg = done.reduce((a, r) => a + r.kgEstimate, 0);
  const saved = done.reduce((a, r) => a + Math.max(0, r.originalValue - r.price), 0);
  return {
    mealsRescued: Math.round(kg * 2),
    moneySaved: Math.round(saved * 100) / 100,
    kgSaved: Math.round(kg * 10) / 10,
    bagsRescued: done.length,
  };
}
export function matchListings(listings: Listing[], category: Category | 'All', query: string): Listing[] {
  const q = query.trim().toLowerCase();
  return listings.filter((l) => {
    if (category !== 'All' && l.category !== category) return false;
    if (!q) return true;
    return `${l.shop} ${l.title} ${l.contents} ${l.category}`.toLowerCase().includes(q);
  }).sort((a, b) => a.distanceKm - b.distanceKm);
}
export { CATEGORIES };
