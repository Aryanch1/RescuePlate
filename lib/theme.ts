import { useWindowDimensions } from 'react-native';
/**
 * RescuePlate design tokens.
 * Identity: "neighbourhood market stall" — warm cream ground #FFF8EC,
 * raspberry primary #9D174D, lime accent #65A30D, ink #2A1A22.
 * Display face Lexend (700/800) via @expo-google-fonts/lexend — a NEW
 * family, different from WalkSafe (navy #101B33 + coral, Plus Jakarta
 * Sans, dark navy dock with raised centre button, concentric ring hero).
 * RescuePlate instead uses a typographic hero, an impact strip, a
 * horizontal category chip row, and a FLAT WHITE bottom tab bar with
 * labelled tabs. No dark dock, no raised centre button, no ring hero,
 * no photo hero with frosted panel. Refresh motif: a shopping basket
 * that fills with colour as you pull / tap refresh.
 */
export const palette = {
  ground: '#FFF8EC', groundDeep: '#F7E8CE',
  raspberry: '#9D174D', raspberryDeep: '#7A1039', raspberrySoft: '#FCE7F1',
  lime: '#65A30D', limeDeep: '#4D7C0F', limeSoft: '#ECFCCB',
  ink: '#2A1A22', inkSoft: '#5C4750', inkLight: '#97808A',
  ok: '#4D7C0F', okSoft: '#ECFCCB', warn: '#B45309', warnSoft: '#FDEECB',
  error: '#B42318', errorSoft: '#FDECEA', success: '#4D7C0F', successSoft: '#ECFCCB',
  body: '#5C4750', muted: '#B8A6AE', line: 'rgba(42, 26, 34, 0.12)',
  surface: '#FFFFFF', glass: 'rgba(255, 255, 255, 0.66)', glassStrong: 'rgba(255, 255, 255, 0.9)',
  sheet: 'rgba(255, 255, 255, 0.95)', aurora: ['#FFF8EC', '#FCE7F1', '#ECFCCB'] as const,
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 12, md: 18, card: 28, sheet: 36, pill: 999, input: 22 } as const;
export const font = { display: 'Lexend_700Bold', displayHeavy: 'Lexend_800ExtraBold', bold: 'Lexend_700Bold' } as const;
export const type = {
  display: { fontFamily: font.displayHeavy, fontSize: 36, lineHeight: 42, letterSpacing: 0.2 },
  displayWide: { fontFamily: font.displayHeavy, fontSize: 50, lineHeight: 56, letterSpacing: 0.2 },
  title: { fontFamily: font.display, fontSize: 24, lineHeight: 30, letterSpacing: 0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;
export const shadows = {
  card: { shadowColor: '#2A1A22', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.09, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#9D174D', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.32, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#2A1A22', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 20, columns: 1, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 640, pad: 28, columns: 1, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1024, pad: 32, columns: 2, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1120, pad: 40, columns: 3, twoPane: true, display: type.displayWide };
}
