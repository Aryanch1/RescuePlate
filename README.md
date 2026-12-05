# RescuePlate

Good food, rescued not wasted. RescuePlate is a surplus food rescue board by Aryanmouli Cherupalli. Local bakeries, cafes and grocers list surplus food bags near closing time at a low price; people nearby browse by category and distance, reserve a bag, see a pickup window and a pickup code, and track their impact: meals rescued, money saved, and approximately how many kilograms of food were saved from the bin.

## Who it helps

- **People on a budget** get good food for about a third of its full value.
- **Shops** turn food they would throw away into a small income and less waste.
- **The neighbourhood** sends less edible food to landfill.

## Features

- Browse board with a typographic hero, a live impact strip, a horizontal category chip row (Bakery, Produce, Cafe, Grocery, Deli, Sweets) and search by craving.
- Six seeded demo listings, clearly labelled DEMO and clearable in Settings: Sunrise Bakery surprise bag, Green Grocer veg box, Cafe Aroma pastry bag, Corner Mart pantry rescue, Olive Deli supper box and Sugar Lane sweet bag, each with price, full value, pickup window, distance and bags left.
- Listing detail with pickup window, distance, bags left and a clear food safety note (check allergens with the shop; never eat food past its use by date).
- Reserve flow: reserving shows your pickup code right on the detail screen, and My Pickups keeps the code, window and status, with picked up and cancel actions.
- Impact tracking: meals rescued (about two per kilogram), money saved against full price, and kilograms saved, on the home strip, My Pickups and the Impact screen, where saved History offers one tap reuse.
- Shop side helper, Write my listing: rough notes like "6 croissants, 2 loaves, pick up by 8" become a clear listing with a category, a suggested rescue price, a pickup deadline and a bag count, ready to add to the board.
- Full accounts system: Welcome gate with Continue with Google, Create account, Log in with Forgot password, and Continue without an account (guest, per visit only). Signed in users stay signed in, and Settings has a profile editor with a resized picture, display name, password reset and sign out. Firebase is not wired yet (TODO-RESCUEPLATE placeholders), so the app runs in full local and guest mode until then.
- Selections and searches start fresh every visit; History is saved on device and can be cleared in Settings.

## Live web app

Coming with the publish step. Run it locally with the commands below.

## Figma design

https://www.figma.com/design/Au3z8C5gavp09Z8rIYHzt5 (Figma design file; the design system is also documented in DESIGN.md)

## How to run

```sh
npm install
npx expo start          # then press a (Android), i (iOS) or w (web)
npx expo export --platform web   # production web build into dist/
```

Backend (Java, Spring Boot 3.3.5):

```sh
cd backend
./mvnw spring-boot:run  # http://localhost:8080 — GET /health, POST /api/write, POST /api/impact, POST /api/match
./mvnw test             # JUnit tests
```

Set `GEMINI_API_KEY` in the backend environment for live listing drafts; without it the backend and the app answer from the honest on-device demo engine and label the result DEMO.

## Tech stack

React Native + Expo (SDK 58) + TypeScript, one codebase for Android, iOS and web; expo-router; Lexend display font; react-native-reanimated spring press states; expo-haptics; expo-blur two-layer glass cards; Java 17 + Spring Boot 3.3.5 backend; Google Gemini (gemini-3.5-flash-lite) server-side only; Firebase Auth and Firestore accounts pattern (not yet configured, TODO-RESCUEPLATE).

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See LICENSE.
