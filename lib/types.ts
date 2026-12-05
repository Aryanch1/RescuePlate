/** RescuePlate types: surplus food listings, reservations, impact, history. */
export type Category = 'Bakery' | 'Produce' | 'Cafe' | 'Grocery' | 'Deli' | 'Sweets';
export const CATEGORIES: Category[] = ['Bakery', 'Produce', 'Cafe', 'Grocery', 'Deli', 'Sweets'];
export interface Listing {
  id: string; shop: string; title: string; contents: string; category: Category;
  price: number; originalValue: number; pickupStart: string; pickupEnd: string;
  distanceKm: number; bagsLeft: number; kgEstimate: number; isDemo: boolean;
}
export type ReservationStatus = 'reserved' | 'pickedup' | 'cancelled';
export interface Reservation {
  id: string; listingId: string; shop: string; title: string; price: number;
  originalValue: number; kgEstimate: number; code: string; pickupStart: string;
  pickupEnd: string; reservedAt: number; status: ReservationStatus; isDemo: boolean;
}
export interface HistoryEntry { id: string; at: number; title: string; listingId: string | null; }
export interface UserProfile { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface ListingDraft { title: string; contents: string; category: Category; suggestedPrice: number; suggestedOriginalValue: number; pickupEnd: string; bags: number; }
export interface WriteOutcome { draft: ListingDraft; source: 'live' | 'demo'; }
export interface Impact { mealsRescued: number; moneySaved: number; kgSaved: number; bagsRescued: number; }
export const SAFETY_NOTE = 'Always check allergens with the shop before you eat, and never eat food that is past its use by date. When in doubt, ask the shop or leave it out.';
export const DISCLAIMER = 'RescuePlate demo listings are examples made on your device. Real pickup, payment and shop availability depend on the shops taking part near you.';
export function money(n: number): string { return `$${n.toFixed(2)}`; }
export function pickupCode(seed: string): string {
  let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return `RP-${String(1000 + (h % 9000))}`;
}
export function categoryColor(c: Category): string {
  switch (c) {
    case 'Bakery': return '#F59E0B';
    case 'Produce': return '#65A30D';
    case 'Cafe': return '#9D174D';
    case 'Grocery': return '#0E7490';
    case 'Deli': return '#7C3AED';
    case 'Sweets': return '#DB2777';
  }
}
export function categoryIcon(c: Category): string {
  switch (c) {
    case 'Bakery': return 'bread-slice';
    case 'Produce': return 'carrot';
    case 'Cafe': return 'coffee';
    case 'Grocery': return 'cart';
    case 'Deli': return 'food-drumstick';
    case 'Sweets': return 'cupcake';
  }
}
