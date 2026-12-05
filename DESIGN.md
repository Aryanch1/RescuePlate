# RescuePlate — Design

## Identity (written before coding)

"Neighbourhood market stall." Warm, friendly, food-first. Not a finance tool, not a safety tool, not a photo app.

- **Layout structure:** typographic hero ("Good food, rescued not wasted.") + lime impact strip, then a horizontal category chip row, a search field, and listing cards led by a coloured category band with a price pill CTA ("Reserve · $4.99").
- **Navigation pattern:** FLAT WHITE bottom tab bar with four labelled tabs (Browse / Write / My Pickups / Settings) and a small raspberry underline on the active tab. No dock, no floating bar, no raised centre button.
- **Hero treatment:** typographic hero, no photo, no rings, no frosted panel over imagery. The impact strip (meals rescued / money saved / kg saved) is the data element.
- **Card shapes:** white cards at 28px radius with a full-width coloured category band (amber Bakery, lime Produce, raspberry Cafe, teal Grocery, violet Deli, pink Sweets) carrying the category icon and name.
- **Display font:** Lexend 700/800 via @expo-google-fonts/lexend — a new family for this app.
- **Palette:** warm cream ground #FFF8EC, raspberry primary #9D174D (deep #7A1039), lime accent #65A30D (deep #4D7C0F), ink #2A1A22, soft raspberry #FCE7F1 and soft lime #ECFCCB surfaces.
- **Refresh motif:** a shopping basket that fills with lime — scrubbed by pull progress on native, replayed by the header basket button on web. No stock spinner anywhere.
- **Glass:** two-layer frosted glass (outer shadow view + inner overflow-hidden BlurView) on listing and content cards over the cream ground, per the Android correctness rule.

## Distinctness vs the previous app (WalkSafe)

| Aspect | WalkSafe (previous) | RescuePlate |
| --- | --- | --- |
| Ground / primary | #F6F7FB / navy #101B33 + coral | cream #FFF8EC / raspberry #9D174D + lime |
| Display font | Plus Jakarta Sans | Lexend |
| Home structure | concentric ring data hero + start-a-walk form | typographic hero + impact strip + category chips + listing board |
| Navigation | dark navy dock, raised coral centre Walk button | flat white tab bar, labelled tabs, no centre button |
| Hero | safety ring (SVG) with countdown | big Lexend headline, no graphic hero |
| Refresh motif | ring pulse / pin ripple | shopping basket filling with lime |
| Cards | navy-tinted glass cards, 30px | white cards, 28px, coloured category band |

No shared home structure, no shared navigation chrome, no shared display font. Pass.

## Tokens

All tokens live in lib/theme.ts only: palette above; spacing 4/8/16/24/32/48; radii card 28, sheet 36, pill 999, input 22; type scale display 36/50, title 24, subtitle 17, body 15, caption 12, label 11; shadows card/glow (raspberry)/float. Components in components/ui.tsx: GlassCard, PrimaryButton (raspberry gradient, glow shadow, spring press to 0.95 with haptics), GhostButton, Chip (pop on select), Field, BouncingDots, DemoBadge, LiveBadge, StatusBadge, BasketFill, BottomTabs.

## Screen inventory and flow

1. **Welcome** (gate): BasketMark, headline, exactly four options — Continue with Google; Create account (name + email + password + confirm, match check); Log in (email/password + Forgot password reset email); Continue without an account (guest, per visit only).
2. **Browse (home):** typographic hero, impact strip (tap opens Impact), category chip row, search field, listing cards grid, empty state card when nothing matches, basket refresh.
3. **Listing detail** (`/listing/[id]`): category band, shop, contents, pickup window, distance, bags left, full value, food safety note, Reserve CTA; after reserving, the pickup code shows in place with an Open My Pickups button. Missing listing shows a friendly "bag is gone" state.
4. **Write a listing** (`/write`): shop name + rough notes, example chips, Write my listing button (bouncing dots while working), draft card labelled LIVE AI or DEMO with price, full value, pickup deadline and bags, Add to board with in-place confirmation, Start over.
5. **My Pickups** (`/pickups`): impact strip, reservation cards with big pickup code, pickup window, I picked it up and Cancel reservation actions, cancelled section, empty state with Browse CTA.
6. **Impact** (`/impact`): big meals-rescued number, bags/money/kg rows, History list with one tap Reuse into a listing detail.
7. **Settings** (`/settings`): profile editor for signed in users (resized base64 picture on users/{uid}, display name, email + sign in method, password reset, sign out) or an account card for guests; demo data clear; History list + clear history; Help and about with the app version read from app config.
8. **Help** (`/help`): Q&A including allergens and use by date safety, DEMO meaning, impact rules, privacy.

## Transition and animation plan

- Stack screens slide from the right (expo-router default for this app).
- Every tappable element: Reanimated spring scale to about 0.95 on press in, spring settle on release; primary actions fire a light haptic on mobile.
- Chips pop (scale bounce) when selected.
- Cards enter with the scroll; the basket refresh fills with lime while refreshing and the list settles back.
- Buttons never freeze: the listing writer shows BouncingDots while it works.
- Reserve feedback is visible where the user is looking: the code appears on the detail screen itself.

## Responsive plan

Breakpoints from useWindowDimensions in lib/theme.ts: under 600dp single column full-width cards; 600 to 840dp same flow, content capped at 640; 840 to 1280dp listing grid expands to two columns and content caps at 1024; 1280dp and up three-column grid inside a centred 1120 shell. Tap targets at least 44px, no horizontal scrolling, no truncated text. Verified on the exported web build at 360, 390, 430, 600, 840, 1024 and 1440 CSS px widths during the publish check (local export verified in this run; live width check belongs to the publish step).

## Per-screen quality + distinctness scores (self-check)

Scores out of 10 against the shared premium rules in the design reference (bold display type, one strong theme colour with discipline, fully round pills, 24px+ card radius, generous whitespace, big numbers with quiet labels, layered soft shadows) and distinctness vs WalkSafe.

| Screen | Quality | Distinctness | Notes |
| --- | --- | --- | --- |
| Welcome | 9 | 9 | Cream ground, Lexend headline, basket mark; nothing like the navy WalkSafe gate |
| Browse | 9 | 10 | Typographic hero + impact strip + category bands; no ring, no photo hero |
| Listing detail | 9 | 9 | Category band header, quiet fact rows, big raspberry code after reserve |
| Write | 8 | 9 | Market stall form card, example chips, draft card with price hero number |
| My Pickups | 9 | 9 | Raspberry impact strip, big Lexend pickup code as the hero element |
| Impact | 8 | 9 | One huge lime number, quiet rows, history reuse |
| Settings | 8 | 8 | Standard account pattern, RescuePlate tokens throughout |
| Help | 8 | 8 | Plain Q&A cards on cream; safety answer up front |

No screen could be mistaken for WalkSafe. Gate passed.
