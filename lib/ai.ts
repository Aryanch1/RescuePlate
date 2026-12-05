import { Platform } from 'react-native';
import { API_BASE, API_BASE_DEFAULT, backendUrl } from './config';
import { computeImpact, writeListing } from './logic';
import type { Impact, ListingDraft, Reservation, WriteOutcome } from './types';
/**
 * RescuePlate AI client. The Java backend serves POST /api/write and
 * POST /api/impact and returns a `source` of "live" or "demo". When it
 * does not answer, the call falls back to the on-device demo engine in
 * lib/logic.ts and is labelled DEMO, so the helper always works and
 * demo output is never presented as live.
 */
function baseUrl(): string { if (API_BASE) return API_BASE; if (Platform.OS === 'web') return ''; return API_BASE_DEFAULT; }
export function backendConfigured(): boolean { return backendUrl.trim().length > 0 || Platform.OS !== 'web'; }
async function postJson(path: string, body: unknown, timeoutMs = 12000): Promise<unknown | null> {
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl()}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
    if (!res.ok) return null; return (await res.json()) as unknown;
  } catch { return null; } finally { clearTimeout(timer); }
}
export async function fetchWrittenListing(notes: string): Promise<WriteOutcome> {
  const data = (await postJson('/api/write', { notes })) as { draft?: ListingDraft; source?: string } | null;
  if (data && data.draft && data.draft.title) return { draft: data.draft, source: data.source === 'live' ? 'live' : 'demo' };
  return { draft: writeListing(notes), source: 'demo' };
}
export async function fetchImpact(reservations: Reservation[]): Promise<{ impact: Impact; source: 'live' | 'demo' }> {
  const slim = reservations.map((r) => ({ price: r.price, originalValue: r.originalValue, kgEstimate: r.kgEstimate, status: r.status }));
  const data = (await postJson('/api/impact', { reservations: slim })) as { impact?: Impact; source?: string } | null;
  if (data && data.impact && typeof data.impact.mealsRescued === 'number') return { impact: data.impact, source: data.source === 'live' ? 'live' : 'demo' };
  return { impact: computeImpact(reservations), source: 'demo' };
}
