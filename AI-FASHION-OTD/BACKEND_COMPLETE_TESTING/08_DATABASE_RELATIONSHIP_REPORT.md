# 08. Database Relationship Verification Report

**Test Database:** `ai_fashion_companion_test` (isolated, dropped after verification)  
**Production Database (`ai_fashion_companion`):** Untouched (read-only inspection only).

---

## Verified Cross-Collection Relationships

| Relationship | Parent Collection | Child / Target Collection | Reference Field(s) | E2E Verification Result |
| :--- | :--- | :--- | :--- | :--- |
| **User → Profile** | `users` | `profiles` | `userId` (unique) | **PASS** — Created profile for User A; verified `userId` ObjectId link and 409 on duplicate. |
| **User → Wardrobe Items** | `users` | `wardrobe_items` | `userId` | **PASS** — Created 2 items for User A; verified `userId` ownership isolation against User B. |
| **Wardrobe Item → GridFS** | `wardrobe_items` | `wardrobeImages.files` / `.chunks` | `imageFileId` | **PASS** — Uploaded binary JPEG, verified GridFS `files` + `chunks`, streamed bytes, and deleted cleanly. |
| **User → Outfits** | `users` | `outfits` | `userId` | **PASS** — Created outfit for User A and verified `userId` reference. |
| **Outfit → Wardrobe Items** | `outfits` | `wardrobe_items` | `wardrobeItemIds[]`, `clothingItemIds[]` | **PASS** — Verified pre-validation hook synced both `wardrobeItemIds` (length 2) and `clothingItemIds` (length 2). |
| **Outfit → Outfit History** | `outfits` | `outfit_histories` | `outfitId`, `userId` | **PASS** — Logged wear event linked to User A's outfit. |
| **User → Preferences** | `users` | `user_preferences` | `userId` (unique) | **PASS** — Updated preferences and verified `user_preferences` document for `userAId`. |
| **AI Conversation → Messages** | `ai_conversations` | `ai_messages` | `conversationId`, `userId` | **PASS** — Created conversation (`ai_conversations`) and sent chat message (`ai_messages`). |
| **User → Events** | `users` | `events` | `userId` | **PASS** — Created event linked to User A and verified persistence in `events`. |
| **User → Avatar** | `users` | `avatars` | `userId` | **PASS** — Created avatar profile and verified persistence in `avatars`. |
| **Group Event → Polls & Options** | `group_events` | `outfit_polls`, `outfit_poll_options` | `createdBy`, `pollId` | **PASS** — Created group event and 2-option outfit poll. |
| **Outfit → Social Share, Likes & Comments** | `outfits` | `outfit_shares`, `social_likes`, `social_comments` | `outfitId`, `shareId`, `userId` | **PASS** — User A shared outfit; User B liked and commented on `shareId`. |
| **Virtual Try-On → Wardrobe Items** | `wardrobe_items` | `virtual_try_ons` | `wardrobeItemIds[]`, `userId` | **PASS** — Created virtual try-on session referencing `item1Id`. |
