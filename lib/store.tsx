import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { seedListings } from './data';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { computeImpact } from './logic';
import type { HistoryEntry, Impact, Listing, ListingDraft, Reservation } from './types';
import { pickupCode } from './types';

const LISTINGS_KEY = 'rescueplate:listings:v1';
const RESERVATIONS_KEY = 'rescueplate:reservations:v1';
const HISTORY_KEY = 'rescueplate:history:v1';
const SEEDED_KEY = 'rescueplate:seeded:v1';
const HISTORY_LIMIT = 40;
export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  listings: Listing[]; reservations: Reservation[]; activeReservations: Reservation[]; impact: Impact; history: HistoryEntry[]; showDemoData: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  reserve: (listing: Listing) => Reservation | null;
  cancelReservation: (id: string) => void; markPickedUp: (id: string) => void;
  addListing: (shop: string, draft: ListingDraft) => Listing;
  recordHistory: (title: string, listingId: string | null) => void; clearHistory: () => void; clearDemoData: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false); const histLoadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [lRaw, rRaw, hRaw, seeded] = await Promise.all([AsyncStorage.getItem(LISTINGS_KEY), AsyncStorage.getItem(RESERVATIONS_KEY), AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(SEEDED_KEY)]);
    const l = loadJson<Listing[]>(lRaw); const rv = loadJson<Reservation[]>(rRaw);
    if (l && l.length > 0) setListings(l); else if (!seeded) { setListings(seedListings()); await AsyncStorage.setItem(SEEDED_KEY, '1'); }
    if (rv) setReservations(rv);
    loadedRef.current = true; setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []); histLoadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(LISTINGS_KEY, JSON.stringify(listings)).catch(() => undefined); }, [listings]);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservations)).catch(() => undefined); }, [reservations]);
  useEffect(() => { if (!histLoadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const activeReservations = useMemo(() => reservations.filter((r) => r.status === 'reserved'), [reservations]);
  const impact = useMemo(() => computeImpact(reservations), [reservations]);
  const showDemoData = useMemo(() => listings.some((l) => l.isDemo), [listings]);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, listingId: string | null) => { setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, listingId }, ...prev].slice(0, HISTORY_LIMIT)); }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const reserve: AppState['reserve'] = useCallback((listing) => {
    if (listing.bagsLeft <= 0) return null;
    const id = uid('res');
    const reservation: Reservation = { id, listingId: listing.id, shop: listing.shop, title: listing.title, price: listing.price, originalValue: listing.originalValue, kgEstimate: listing.kgEstimate, code: pickupCode(id + listing.id), pickupStart: listing.pickupStart, pickupEnd: listing.pickupEnd, reservedAt: Date.now(), status: 'reserved', isDemo: false };
    setListings((prev) => prev.map((l) => (l.id === listing.id ? { ...l, bagsLeft: Math.max(0, l.bagsLeft - 1) } : l)));
    setReservations((prev) => [reservation, ...prev]);
    recordHistory(`Reserved ${listing.title} at ${listing.shop}`, listing.id);
    return reservation;
  }, [recordHistory]);
  const cancelReservation = useCallback((id: string) => {
    setReservations((prev) => {
      const target = prev.find((r) => r.id === id);
      if (target && target.status === 'reserved') setListings((ls) => ls.map((l) => (l.id === target.listingId ? { ...l, bagsLeft: l.bagsLeft + 1 } : l)));
      return prev.map((r) => (r.id === id ? { ...r, status: 'cancelled' as const } : r));
    });
    recordHistory('Cancelled a reservation', null);
  }, [recordHistory]);
  const markPickedUp = useCallback((id: string) => { setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'pickedup' as const } : r))); recordHistory('Picked up a rescue bag', null); }, [recordHistory]);
  const addListing: AppState['addListing'] = useCallback((shop, draft) => {
    const listing: Listing = { id: uid('listing'), shop: shop.trim() || 'My Shop', title: draft.title, contents: draft.contents, category: draft.category, price: draft.suggestedPrice, originalValue: draft.suggestedOriginalValue, pickupStart: '18:00', pickupEnd: draft.pickupEnd, distanceKm: 0.1, bagsLeft: draft.bags, kgEstimate: 1.0, isDemo: false };
    setListings((prev) => [listing, ...prev]); recordHistory(`Listed ${draft.title}`, listing.id); return listing;
  }, [recordHistory]);
  const clearDemoData = useCallback(() => { setListings((prev) => prev.filter((l) => !l.isDemo)); }, []);
  const value: AppState = { listings, reservations, activeReservations, impact, history, showDemoData, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, reserve, cancelReservation, markPickedUp, addListing, recordHistory, clearHistory, clearDemoData };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
