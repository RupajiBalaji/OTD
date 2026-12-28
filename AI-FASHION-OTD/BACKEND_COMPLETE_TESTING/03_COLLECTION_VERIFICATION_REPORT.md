# 03. MongoDB Collection Verification Report

**Primary Database (Read-Only Inspection):** `ai_fashion_companion` (Untouched)  
**Persistent Test Database (MongoDB Compass Ready):** `ai_fashion_companion_test` (Kept permanently in MongoDB Atlas for manual inspection)

---

## 1. Persistent Test Database Inventory (`ai_fashion_companion_test`)

Every count and sample `_id` below was queried directly from MongoDB Atlas after running the E2E API suite:

| # | Collection Name | Document Count | Sample Document `_id`(s) |
| :--- | :--- | :---: | :--- |
| 1 | `ai_conversations` | 1 | `6b0e874d6b177166c4e4f6ea` |
| 2 | `ai_messages` | 2 | `6b0e874d6b177166c4e4f6eb`, `6b0e874e6b177166c4e4f6ec` |
| 3 | `avatars` | 1 | `6b0e874d583475b9fcd4848b` |
| 4 | `events` | 1 | `6b0e874d6b177166c4e4f6e9` |
| 5 | `fashion_trends` | 0 | — *(no public POST seed endpoint)* |
| 6 | `group_event_members` | 1 | `6b0e874e6b177166c4e4f6ee` |
| 7 | `group_events` | 1 | `6b0e874e6b177166c4e4f6ed` |
| 8 | `outfit_generations` | 1 | `6b0e874d6b177166c4e4f6e6` |
| 9 | `outfit_histories` | 1 | `6b0e874d6b177166c4e4f6e8` |
| 10 | `outfit_poll_options` | 2 | `6b0e874e6b177166c4e4f6f0`, `6b0e874e6b177166c4e4f6f1` |
| 11 | `outfit_poll_votes` | 1 | `6b0e874e6b177166c4e4f6f2` |
| 12 | `outfit_polls` | 1 | `6b0e874e6b177166c4e4f6ef` |
| 13 | `outfit_shares` | 1 | `6b0e874e6b177166c4e4f6f4` |
| 14 | `outfits` | 1 | `6b0e874d6b177166c4e4f6e5` |
| 15 | `profiles` | 2 | `6b0e874c6b177166c4e4f6d9`, `6b0e874c6b177166c4e4f6da` |
| 16 | `refreshtokens` | 2 | `6b0e874c6b177166c4e4f6d6`, `6b0e874c6b177166c4e4f6d8` |
| 17 | `shopping_recommendations` | 1 | `6b0e874e6b177166c4e4f6f3` |
| 18 | `social_comments` | 1 | `6b0e874e6b177166c4e4f6f6` |
| 19 | `social_likes` | 1 | `6b0e874e6b177166c4e4f6f5` |
| 20 | `user_preferences` | 1 | `6b0e874d583475b9fcd4848a` |
| 21 | `user_trend_interactions` | 0 | — *(depends on `fashion_trends` items)* |
| 22 | `user_vibes` | 1 | `6b0e874e6b177166c4e4f6f8` |
| 23 | `users` | 2 | `6b0e874c6b177166c4e4f6d5`, `6b0e874c6b177166c4e4f6d7` |
| 24 | `venue_intelligence` | 0 | — |
| 25 | `venues` | 1 | `6b0e874e6b177166c4e4f6f7` |
| 26 | `virtual_try_ons` | 1 | `6b0e874e6b177166c4e4f6f9` |
| 27 | `wardrobe_gaps` | 0 | — *(no gap records emitted for complete core wardrobe)* |
| 28 | `wardrobe_items` | 3 | `6b0e874c6b177166c4e4f6db`, `6b0e874c6b177166c4e4f6dc`, `6b0e874c6b177166c4e4f6dd` |
| 29 | `wardrobe_usage` | 1 | `6b0e874e6b177166c4e4f6fa` |
| 30 | `wardrobeImages.chunks` | 2 | `6b0e874d6b177166c4e4f6e0`, `6b0e874d6b177166c4e4f6e2` |
| 31 | `wardrobeImages.files` | 2 | `6b0e874c6b177166c4e4f6df`, `6b0e874d6b177166c4e4f6e1` |
| 32 | `weather_snapshots` | 0 | — *(blocked by missing `OPENWEATHER_API_KEY`)* |

---

## 2. Production Database Safety Confirmation (`ai_fashion_companion`)

- `ai_fashion_companion` was **never modified or deleted** (`users: 1`, `refreshtokens: 5`, `wardrobe_items: 1`).
