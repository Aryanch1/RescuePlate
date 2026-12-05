import type { Listing } from './types';
/** Seeded demo listings, clearly labelled DEMO in the app and clearable in Settings. */
export function seedListings(): Listing[] {
  return [
    { id: 'demo-l1', shop: 'Sunrise Bakery', title: 'Sunrise Bakery Surprise Bag', contents: 'A surprise mix of todays unsold breads and pastries. Expect croissants, rolls and a sweet treat.', category: 'Bakery', price: 4.99, originalValue: 15.0, pickupStart: '19:30', pickupEnd: '20:30', distanceKm: 0.4, bagsLeft: 5, kgEstimate: 1.2, isDemo: true },
    { id: 'demo-l2', shop: 'Green Grocer', title: 'Green Grocer Veg Box', contents: 'Seasonal vegetables and fruit that are still fresh but will not keep until tomorrow.', category: 'Produce', price: 5.49, originalValue: 16.5, pickupStart: '18:45', pickupEnd: '19:45', distanceKm: 0.8, bagsLeft: 3, kgEstimate: 2.4, isDemo: true },
    { id: 'demo-l3', shop: 'Cafe Aroma', title: 'Cafe Aroma Pastry Bag', contents: 'End of day muffins, banana bread slices and cookies from the counter cabinet.', category: 'Cafe', price: 3.99, originalValue: 12.0, pickupStart: '17:30', pickupEnd: '18:15', distanceKm: 1.1, bagsLeft: 4, kgEstimate: 0.8, isDemo: true },
    { id: 'demo-l4', shop: 'Corner Mart', title: 'Corner Mart Pantry Rescue', contents: 'Yogurts, cheese and ready items close to their date but still good tonight and tomorrow.', category: 'Grocery', price: 6.99, originalValue: 20.0, pickupStart: '20:00', pickupEnd: '21:00', distanceKm: 1.6, bagsLeft: 2, kgEstimate: 1.8, isDemo: true },
    { id: 'demo-l5', shop: 'Olive Deli', title: 'Olive Deli Supper Box', contents: 'Leftover salads, olives, hummus and flatbread from the deli counter.', category: 'Deli', price: 5.99, originalValue: 17.5, pickupStart: '19:00', pickupEnd: '20:00', distanceKm: 2.2, bagsLeft: 3, kgEstimate: 1.4, isDemo: true },
    { id: 'demo-l6', shop: 'Sugar Lane', title: 'Sugar Lane Sweet Bag', contents: 'Day old cakes, tarts and doughnuts that still taste great with a cup of tea.', category: 'Sweets', price: 4.49, originalValue: 13.5, pickupStart: '18:30', pickupEnd: '19:30', distanceKm: 2.9, bagsLeft: 6, kgEstimate: 0.9, isDemo: true },
  ];
}
