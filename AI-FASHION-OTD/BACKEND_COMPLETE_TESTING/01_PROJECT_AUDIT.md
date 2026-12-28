# 01. Project Audit & Architecture Mapping

**Project:** AI Fashion Companion (`AI-FASHION-OTD`)  
**Stack:** Node.js, Express.js v5, TypeScript, MongoDB Atlas, Mongoose v9, MongoDB GridFS, JWT, Zod v4, Vitest v5  
**Audit Scope:** All source files under `src/`, all 32 Mongoose models, all 18 module route groups (92 mounted endpoints + `/health`), and all 25 Vitest test suites.

---

## 1. Module-to-Database Mapping

| Module | Base Route | Controller | Service(s) | Validator | Mongoose Model(s) | MongoDB Collection(s) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Health** | `/health` | Inline (`src/app.ts`) | — | — | — | — |
| **Authentication** | `/api/auth` | `auth.controller.ts` | `auth.service.ts` | `auth.validator.ts` | `User`, `RefreshToken` | `users`, `refreshtokens` |
| **Profile** | `/api/profile` | `profile.controller.ts` | `profile.service.ts` | `profile.validator.ts` | `Profile` | `profiles` |
| **Wardrobe** | `/api/wardrobe` | `wardrobe.controller.ts` | `wardrobe.service.ts` | `wardrobe.validator.ts` | `WardrobeItem` | `wardrobe_items` |
| **Wardrobe Images** | `/api/wardrobe` | `wardrobe-image.controller.ts` | `wardrobe-image.service.ts`, `gridfs.service.ts`, `clothing-recognition.service.ts` | `wardrobe-attributes.validator.ts` | `WardrobeItem` + GridFS | `wardrobe_items`, `wardrobeImages.files`, `wardrobeImages.chunks` |
| **Outfits** | `/api/outfits` | `outfits.controller.ts` | `outfits.service.ts`, `outfit-generation.service.ts`, `outfit-history.service.ts`, `outfit-ranking.service.ts`, `outfit-repetition.service.ts`, `outfit-validation.service.ts` | `outfits.validator.ts` | `Outfit`, `OutfitGeneration`, `OutfitHistory`, `OutfitRating` | `outfits`, `outfit_generations`, `outfit_histories`, `outfit_ratings` |
| **Events** | `/api/events` | `events.controller.ts` | `events.service.ts` | `events.validator.ts` | `Event` | `events` |
| **AI** | `/api/ai` | `ai.controller.ts` | `ai.service.ts`, `ai-memory.service.ts`, `ai-refinement.service.ts`, `outfit-pipeline.service.ts` | `ai.validator.ts` | `AIConversation`, `AIMessage` | `ai_conversations`, `ai_messages` |
| **Avatar** | `/api/avatar` | `avatar.controller.ts` | `avatar.service.ts` | `avatar.validator.ts` | `Avatar` | `avatars` |
| **Preferences** | `/api/preferences` | `preferences.controller.ts` | `preferences.service.ts` | `preferences.validator.ts` | `UserPreference` | `user_preferences` |
| **Groups** | `/api/groups` | `groups.controller.ts` | `groups.service.ts` | `groups.validator.ts` | `GroupEvent`, `GroupEventMember`, `OutfitPoll`, `OutfitPollOption`, `OutfitPollVote` | `group_events`, `group_event_members`, `outfit_polls`, `outfit_poll_options`, `outfit_poll_votes` |
| **Shopping** | `/api/shopping` | `shopping.controller.ts` | `shopping.service.ts` | `shopping.validator.ts` | `ShoppingRecommendation` | `shopping_recommendations` |
| **Social** | `/api/social` | `social.controller.ts` | `social.service.ts` | `social.validator.ts` | `OutfitShare`, `ShareRecipient`, `SocialLike`, `SocialComment` | `outfit_shares`, `share_recipients`, `social_likes`, `social_comments` |
| **Trends** | `/api/trends` | `trends.controller.ts` | `trends.service.ts` | `trends.validator.ts` | `FashionTrend`, `UserTrendInteraction` | `fashion_trends`, `user_trend_interactions` |
| **Venues** | `/api/venues` | `venues.controller.ts` | `venues.service.ts` | `venues.validator.ts` | `Venue`, `VenueIntelligence` | `venues`, `venue_intelligence` |
| **Vibes** | `/api/vibes` | `vibes.controller.ts` | `vibes.service.ts` | `vibes.validator.ts` | `UserVibe` | `user_vibes` |
| **Virtual Try-On** | `/api/virtual-try-on` | `virtual-try-on.controller.ts` | `virtual-try-on.service.ts` | `virtual-try-on.validator.ts` | `VirtualTryOn` | `virtual_try_ons` |
| **Wardrobe Intelligence** | `/api/wardrobe-intelligence` | `wardrobe-intelligence.controller.ts` | `wardrobe-intelligence.service.ts` | `wardrobe-intelligence.validator.ts` | `WardrobeUsage`, `WardrobeGap` | `wardrobe_usage`, `wardrobe_gaps` |
| **Weather** | `/api/weather` | `weather.controller.ts` | `weather.service.ts` | `weather.validator.ts` | `WeatherSnapshot` | `weather_snapshots` |

---

## 2. Build, Typecheck & Automated Test Baseline

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| **TypeScript Typecheck** | `npm run typecheck` (`tsc --noEmit`) | **PASS** | Exit code 0, 0 errors |
| **Production Build** | `npm run build` (`tsc --project tsconfig.build.json`) | **PASS** | Exit code 0, emitted to `dist/` |
| **Vitest Suite** | `npm test` (`vitest run`) | **PASS** | 25/25 test files passed, 210/210 tests passed |
