# RescuePlate backend

Spring Boot 3.3.5 (Java 17) service that turns a shop's rough surplus food notes into a clear listing, computes rescue impact, and matches listings to a category or craving. Copyright (c) Aryanmouli Cherupalli.

Endpoints:

- `GET /health` — `{ "status": "ok", "app": "rescueplate" }` (`/api/health` also works).
- `POST /api/write` — `{ "notes": "6 croissants, 2 loaves, pick up by 8" }` →
  `{ "draft": { "title": "Bakery Surprise Bag", "contents": "...", "category": "Bakery", "suggestedPrice": 6.86, "suggestedOriginalValue": 20.8, "pickupEnd": "20:00", "bags": 3 }, "source": "demo" | "live" }`.
- `POST /api/impact` — `{ "reservations": [{ "price": 5.49, "originalValue": 16.5, "kgEstimate": 2.4, "status": "pickedup" }] }` →
  `{ "impact": { "mealsRescued": 5, "moneySaved": 11.01, "kgSaved": 2.4, "bagsRescued": 1 }, "source": "demo" }`.
  Only `reserved` and `pickedup` reservations count; meals are estimated at two per kilogram.
- `POST /api/match` — `{ "category": "Bakery", "query": "croissant", "listings": [ ... ] }` →
  `{ "matches": [ ... ], "source": "demo" }`, filtered by category and query, sold out bags dropped, sorted by distance.

## Live vs demo

- **Live** (`source: "live"`): when `GEMINI_API_KEY` is set, `/api/write` goes to Google Gemini (`gemini-3.5-flash-lite`) through the OpenAI-compatible endpoint `https://generativelanguage.googleapis.com/v1beta/openai/`. The key comes from the environment only — never from code or the repo, and it is never logged.
- **Demo** (`source: "demo"`): when no key is set, or the AI call fails, `/api/write` answers from the built-in rule base in `ListingWriter` — food keyword categories (Bakery, Produce, Cafe, Grocery, Deli, Sweets), item counting with the pickup time stripped out, a rescue price at about a third of full value with a $2.99 floor, and pickup time parsing ("by 8" means 20:00 for a food shop). The writer never invents a shop name, an allergen claim, or a use by date. The app always says which mode the answer came from.

`ListingWriter` and `ImpactCalculator` are pure Java classes with no Spring dependencies, so the app's on-device demo engine (lib/logic.ts) mirrors these exact rules.

## Run

```sh
cd backend
export JAVA_HOME=/home/hatch/tools/jdk-17.0.21+9   # or any JDK 17
./mvnw spring-boot:run        # serves on http://localhost:8080
```

With a key, start with `GEMINI_API_KEY=<your key> ./mvnw spring-boot:run` for live listing drafts.

## Test

```sh
./mvnw test                   # JUnit tests for the writer, impact, match and controller
./mvnw package                # builds the runnable jar in target/
```
