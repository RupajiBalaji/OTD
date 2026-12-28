# MongoDB Schema Report — AI Fashion Companion Backend

## 1. Executive Summary

This report documents every Mongoose model, collection, schema definition, field, constraint, relationship, and index implemented in the **AI Fashion Companion (`AI-FASHION-OTD`)** backend.

- **ODM Engine:** Mongoose v9.x on Node.js / TypeScript
- **Database Architecture:** Document-oriented MongoDB with MongoDB GridFS for binary image storage
- **Total Mongoose Schemas/Models:** 32 domain models + 2 GridFS internal collections (`wardrobeImages.files`, `wardrobeImages.chunks`)
- **Key Relationships:** Rooted on `User._id` (UUID-compliant `ObjectId`) using standard Mongoose referencing (`ref`) and strict document ownership enforcement across all data access services.

---

## 2. Model-by-Model Schema Specifications

### 2.1 Core Authentication & User Management

#### `User`
- **File:** `src/models/User.ts`
- **Collection Name:** `users`
- **Schema Name:** `userSchema`
- **Timestamps:** Yes (`createdAt`, `updatedAt` enabled via `{ timestamps: true }`)
- **Fields:**
  | Field | Type | Required | Default | Validation / Constraints | Description |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | `_id` | `ObjectId` | Auto | Generated | Primary Key | User identifier |
  | `name` | `String` | Yes | — | `trim: true`, `minlength: 2`, `maxlength: 100` | Full display name |
  | `email` | `String` | Yes | — | `required: true`, `unique: true`, `lowercase: true`, `trim: true`, RFC 5322 regex validation | Primary authentication identity |
  | `passwordHash` | `String` | Yes | — | `required: true`, Argon2id hash string | Securely hashed password |
  | `role` | `String` | No | `"user"` | `enum: ["user", "admin"]` | Access control role |
  | `isActive` | `Boolean` | No | `true` | Boolean flag | Account status flag |
  | `createdAt` | `Date` | Auto | `now` | Timestamps | Document creation timestamp |
  | `updatedAt` | `Date` | Auto | `now` | Timestamps | Document modification timestamp |
- **Indexes:**
  - `{ email: 1 }` (Unique constraint)

#### `RefreshToken`
- **File:** `src/models/RefreshToken.ts`
- **Collection Name:** `refreshtokens`
- **Schema Name:** `RefreshTokenSchema`
- **Timestamps:** Yes (`createdAt`, `updatedAt`)
- **Fields:**
  | Field | Type | Required | Default | Validation / Constraints | Description |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | `_id` | `ObjectId` | Auto | Generated | Primary Key | Token document ID |
  | `userId` | `ObjectId` | Yes | — | `ref: "User"`, Required | Reference to parent `User` |
  | `tokenHash` | `String` | Yes | — | `unique: true`, Required | SHA-256 hash of refresh token |
  | `expiresAt` | `Date` | Yes | — | Required | Token expiration wall-clock time |
  | `revokedAt` | `Date` | No | `null` | Nullable date | Timestamp when revoked during rotation |
  | `createdAt` | `Date` | Auto | `now` | Timestamps | Creation timestamp |
  | `updatedAt` | `Date` | Auto | `now` | Timestamps | Modification timestamp |
- **Indexes:**
  - `{ tokenHash: 1 }` (Unique constraint)
  - `{ expiresAt: 1 }` (TTL index: `{ expireAfterSeconds: 0 }` — auto-deletes expired sessions)

#### `Profile`
- **File:** `src/models/Profile.ts`
- **Collection Name:** `profiles`
- **Schema Name:** `profileSchema`
- **Timestamps:** Yes (`createdAt`, `updatedAt`)
- **Fields:**
  | Field | Type | Required | Default | Validation / Constraints | Description |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | `_id` | `ObjectId` | Auto | Generated | Primary Key | Profile document ID |
  | `userId` | `ObjectId` | Yes | — | `ref: "User"`, `unique: true` | Unique 1-to-1 link to `User` |
  | `displayName` | `String` | No | `""` | `trim: true`, `maxlength: 100` | User chosen profile name |
  | `bio` | `String` | No | `""` | `trim: true`, `maxlength: 500` | Self-description biography |
  | `avatarFileId` | `ObjectId` | No | `null` | `ref: "wardrobeImages.files"` | Link to GridFS uploaded avatar image |
  | `preferredStyles`| `[String]` | No | `[]` | Style taxonomy | Style tags (e.g. casual, minimalist) |
  | `preferredColors`| `[String]` | No | `[]` | Hex or color names | Dominant color preferences |
  | `preferredSeasons`| `[String]` | No | `["all-season"]`| Season taxonomy | Spring, summer, autumn, winter |
  | `measurements` | `Object` | No | Nested | Sub-document: `heightCm`, `weightKg`, `bodyShape` | Physical sizing metadata |
  | `budgetRange` | `Object` | No | Nested | Sub-document: `min` (default 0), `max` (default 10000), `currency` (default "INR") | Price filtering thresholds |
  | `isPublic` | `Boolean` | No | `true` | Visibility toggle | Whether profile is visible in social feeds |
- **Indexes:**
  - `{ userId: 1 }` (Unique constraint)

---

### 2.2 Wardrobe & Garment Storage

#### `WardrobeItem`
- **File:** `src/models/WardrobeItem.ts`
- **Collection Name:** `wardrobeitems`
- **Schema Name:** `wardrobeItemSchema`
- **Timestamps:** Yes (`createdAt`, `updatedAt`)
- **Fields:**
  | Field | Type | Required | Default | Validation / Constraints | Description |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | `_id` | `ObjectId` | Auto | Generated | Primary Key | Garment document ID |
  | `userId` | `ObjectId` | Yes | — | `ref: "User"` | Garment owner |
  | `name` | `String` | Yes | — | `trim: true`, `minlength: 2`, `maxlength: 100` | Garment label/name |
  | `category` | `String` | Yes | — | `enum: ["tops", "bottoms", "shoes", "outerwear", "accessories", "dresses", "other"]` | Core garment taxonomy |
  | `color` | `String` | Yes | — | `trim: true`, `maxlength: 50` | Primary color label |
  | `secondaryColor` | `String` | No | `undefined`| `trim: true`, `maxlength: 50` | Secondary accent color |
  | `style` | `String` | Yes | `"casual"` | `enum: ["casual", "formal", "smart-casual", "streetwear", "sporty", "traditional", "party", "minimalist", "other"]` | Style classification |
  | `season` | `[String]` | Yes | — | Array of seasons (`"spring"`, `"summer"`, `"autumn"`, `"winter"`, `"all-season"`), min length 1 | Compatible seasons |
  | `occasions` | `[String]` | No | `[]` | Array of strings | Occasion compatibility |
  | `material` | `String` | No | `undefined`| `trim: true`, `maxlength: 80` | Fabric/material composition |
  | `pattern` | `String` | No | `undefined`| `trim: true`, `maxlength: 80` | Pattern (solid, striped, etc.) |
  | `imageFileId` | `ObjectId` | No | `undefined`| `ref: "wardrobeImages.files"` | GridFS image reference |
  | `isFavorite` | `Boolean` | No | `false` | Boolean | Starred/favorite garment |
  | `wearCount` | `Number` | No | `0` | Min 0, integer | Total wear occurrences |
  | `lastWorn` | `Date` | No | `undefined`| Date timestamp | Timestamp when garment was last worn |
- **Indexes:**
  - `{ userId: 1, category: 1 }` (Optimizes category filtered closet browsing)
  - `{ userId: 1, createdAt: -1 }` (Optimizes chronologically sorted closet queries)
  - `{ userId: 1, isFavorite: 1 }` (Optimizes favorite garment lookups)

#### `GridFS Collections: wardrobeImages.files & wardrobeImages.chunks`
- **File:** `src/config/gridfs.ts` & `src/integrations/storage/gridfs.service.ts`
- **Bucket Name:** `wardrobeImages`
- **Storage Strategy:** Chunks stored in 255KB binary segments in `wardrobeImages.chunks` indexed on `{ files_id: 1, n: 1 }`, metadata and filenames stored in `wardrobeImages.files`.

---

### 2.3 Outfits & Styling Pipeline

#### `Outfit`
- **File:** `src/models/Outfit.ts`
- **Collection Name:** `outfits`
- **Schema Name:** `outfitSchema`
- **Timestamps:** Yes (`createdAt`, `updatedAt`)
- **Fields:**
  | Field | Type | Required | Default | Validation / Constraints | Description |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | `_id` | `ObjectId` | Auto | Generated | Primary Key | Outfit ID |
  | `userId` | `ObjectId` | Yes | — | `ref: "User"` | Creator and owner |
  | `name` | `String` | Yes | — | `trim: true`, `minlength: 2`, `maxlength: 100` | Outfit title |
  | `description`| `String` | No | `""` | `trim: true`, `maxlength: 1000` | Outfit description |
  | `wardrobeItemIds`| `[ObjectId]` | Yes* | `[]` | `ref: "WardrobeItem"`, array of garment IDs | Canonical collection of items |
  | `clothingItemIds`| `[ObjectId]` | Yes* | `[]` | `ref: "WardrobeItem"`, bidirectional alias | Synchronized validator alias |
  | `occasion` | `String` | No | `"casual"` | `trim: true`, `lowercase: true` | Target occasion |
  | `style` | `String` | No | `"casual"` | `enum: OUTFIT_STYLES` | Aesthetic classification |
  | `season` | `String` | No | `"all-season"` | `enum: OUTFIT_SEASONS` | Seasonal appropriateness |
  | `isFavorite` | `Boolean` | No | `false` | Boolean flag | Favorite flag |
  | `notes` | `String` | No | `""` | `trim: true`, `maxlength: 1000` | User styling notes |
  | `wornAt` | `Date` | No | `undefined`| Optional Date | Last worn timestamp |
- **Indexes:**
  - `{ userId: 1, createdAt: -1 }` (Compound index)
  - `{ userId: 1, isFavorite: 1 }` (Compound index)

#### `OutfitHistory`
- **File:** `src/models/OutfitHistory.ts`
- **Collection Name:** `outfithistories`
- **Schema Name:** `outfitHistorySchema`
- **Timestamps:** Yes (`createdAt`, `updatedAt`)
- **Fields:**
  | Field | Type | Required | Default | Description |
  | :--- | :--- | :--- | :--- | :--- |
  | `userId` | `ObjectId` | Yes | — | Reference to `User` |
  | `outfitId` | `ObjectId` | No | `undefined` | Reference to parent `Outfit` (if saved) |
  | `outfitName`| `String` | No | `""` | Snapshot of outfit title at wear time |
  | `wardrobeItemIds` | `[ObjectId]` | No | `[]` | Snapshot of garments worn |
  | `occasion` | `String` | No | `"casual"` | Occasion where outfit was worn |
  | `wornAt` | `Date` | Yes | `Date.now` | Wear date and time |
  | `notes` | `String` | No | `""` | User log reflections |
  | `feedback` | `String` | No | `"good"` | `enum: ["great", "good", "neutral", "poor"]` |
- **Indexes:**
  - `{ userId: 1, wornAt: -1 }` (Timeline sorting index)
  - `{ userId: 1, outfitId: 1 }` (Repetition lookup index)

#### `OutfitGeneration`
- **File:** `src/models/OutfitGeneration.ts`
- **Collection Name:** `outfitgenerations`
- **Schema Name:** `outfitGenerationSchema`
- **Timestamps:** Yes (`createdAt`, `updatedAt`)
- **Fields:**
  | Field | Type | Required | Default | Description |
  | :--- | :--- | :--- | :--- | :--- |
  | `userId` | `ObjectId` | Yes | — | Reference to `User` |
  | `occasion` | `String` | No | `"casual"` | Requested generation occasion |
  | `requestedStyle`| `String` | No | `"casual"` | Target style |
  | `season` | `String` | No | `"all-season"` | Season filter |
  | `wardrobeItemIds` | `[ObjectId]` | No | `[]` | Candidate item pool provided |
  | `excludedItemIds` | `[ObjectId]` | No | `[]` | Items explicitly excluded |
  | `status` | `String` | Yes | `"pending"` | `enum: ["pending", "processing", "completed", "failed"]` |
  | `recommendations` | `[Object]` | No | `[]` | Generated item combinations, scores, and explanations |
  | `weather` | `Object` | No | Nested | Sourced weather conditions (`temperatureC`, `condition`) |
  | `errorMessage` | `String` | No | `undefined` | Detailed error trace if failed |
- **Indexes:**
  - `{ userId: 1, createdAt: -1 }` (Recent generation queries)

#### `OutfitRating`
- **File:** `src/models/OutfitRating.ts`
- **Collection Name:** `outfitratings`
- **Fields:** `userId`, `outfitId`, `rating` (1–5), `review`, timestamps.
- **Indexes:** `{ userId: 1, outfitId: 1 }` (Unique constraint — 1 review per user per outfit).

---

### 2.4 AI Stylist, Memory & Virtual Try-On

#### `AIConversation`
- **File:** `src/models/AIConversation.ts`
- **Collection Name:** `aiconversations`
- **Fields:**
  | Field | Type | Required | Default | Description |
  | :--- | :--- | :--- | :--- | :--- |
  | `userId` | `ObjectId` | Yes | — | Reference to `User` |
  | `title` | `String` | Yes | `"Stylist Consultation"` | Conversation title |
  | `status` | `String` | Yes | `"active"` | `enum: ["active", "archived", "closed"]` |
  | `lastMessageAt` | `Date` | Yes | `Date.now` | Most recent message timestamp |
- **Indexes:**
  - `{ userId: 1, updatedAt: -1 }`
  - `{ userId: 1, status: 1 }`

#### `AIMessage`
- **File:** `src/models/AIMessage.ts`
- **Collection Name:** `aimessages`
- **Fields:**
  | Field | Type | Required | Default | Description |
  | :--- | :--- | :--- | :--- | :--- |
  | `conversationId` | `ObjectId` | Yes | — | Reference to `AIConversation` |
  | `userId` | `ObjectId` | Yes | — | Reference to `User` |
  | `role` | `String` | Yes | — | `enum: ["user", "assistant", "system"]` |
  | `content` | `String` | Yes | — | Text content of interaction |
  | `metadata` | `Object` | No | `{}` | Provider name, model, suggested item IDs |
- **Indexes:**
  - `{ conversationId: 1, createdAt: 1 }` (Message chronological order)
  - `{ userId: 1, createdAt: -1 }`

#### `VirtualTryOn`
- **File:** `src/models/VirtualTryOn.ts`
- **Collection Name:** `virtualtryons`
- **Fields:**
  | Field | Type | Required | Default | Description |
  | :--- | :--- | :--- | :--- | :--- |
  | `userId` | `ObjectId` | Yes | — | Reference to `User` |
  | `wardrobeItemIds` | `[ObjectId]` | Yes | — | Array of garments to drape/try on |
  | `tryOnType` | `String` | Yes | `"full_outfit"` | `enum: ["full_outfit", "single_item"]` |
  | `userImageUrl` | `String` | Yes | — | URL/path of source subject |
  | `status` | `String` | Yes | `"pending"` | `enum: ["pending", "processing", "completed", "failed"]` |
  | `resultImageUrl` | `String` | No | `undefined` | Generated rendered image URL |
  | `aiProvider` | `String` | No | `undefined` | Upstream rendering model/provider |
  | `prompt` | `String` | No | `undefined` | Styling prompt |
  | `errorMessage` | `String` | No | `undefined` | Explicit failure description |
- **Indexes:**
  - `{ userId: 1, createdAt: -1 }`

#### `Avatar`
- **File:** `src/models/Avatar.ts`
- **Collection Name:** `avatars`
- **Fields:**
  | Field | Type | Required | Default | Description |
  | :--- | :--- | :--- | :--- | :--- |
  | `userId` | `ObjectId` | Yes | — | Reference to `User` (1-to-1) |
  | `imageFileId` | `ObjectId` | No | `undefined` | Reference to GridFS avatar image |
  | `imageUrl` | `String` | No | `undefined` | Direct URL |
  | `source` | `String` | Yes | `"upload"` | `enum: ["upload", "generated", "preset"]` |
  | `skinTone` | `String` | No | `"medium"` | `enum: ["fair", "light", "medium", "olive", "tan", "rich", "deep"]` |
  | `bodyShape` | `String` | No | `"rectangle"` | `enum: ["hourglass", "pear", "rectangle", "inverted-triangle", "apple", "athletic"]` |
  | `genderPresentation`| `String`| No | `"neutral"` | `enum: ["masculine", "feminine", "neutral"]` |
  | `heightCm` | `Number` | No | `170` | Height in cm |
  | `weightKg` | `Number` | No | `65` | Weight in kg |
  | `isActive` | `Boolean` | No | `true` | Active status |
- **Indexes:**
  - `{ userId: 1 }` (Unique constraint)

#### `UserPreference`
- **File:** `src/models/UserPreference.ts`
- **Collection Name:** `userpreferences`
- **Fields:** `userId` (Unique), `preferredStyles`, `preferredColors`, `preferredSeasons`, `preferredCategories`, `excludedColors`, `excludedCategories`, `budgetMin`, `budgetMax`, `preferredFit`, `recommendationSettings` (`useWeather`, `considerOccasion`, `avoidRecentOutfits`, `frequencyAvoidanceDays`).
- **Indexes:** `{ userId: 1 }` (Unique constraint).

---

### 2.5 Wardrobe Intelligence & Social Modules

#### `WardrobeGap`
- **File:** `src/models/WardrobeGap.ts`
- **Collection Name:** `wardrobegaps`
- **Fields:** `userId`, `category`, `title`, `description`, `reason`, `priority` (`"high"`, `"medium"`, `"low"`), `suggestedColors`, `suggestedStyles`, `suggestedSeasons`, `suggestedItemTypes`, `status` (`"identified"`, `"recommended"`, `"purchased"`, `"dismissed"`), `lastAnalyzedAt`.
- **Indexes:**
  - `{ userId: 1, priority: 1, createdAt: -1 }`
  - `{ userId: 1, category: 1 }`

#### `WardrobeUsage`
- **File:** `src/models/WardrobeUsage.ts`
- **Collection Name:** `wardrobeusages`
- **Fields:** `userId`, `wardrobeItemId` (`ref: "WardrobeItem"`), `outfitId`, `eventId`, `occasion`, `usedAt`, `notes`.
- **Indexes:**
  - `{ userId: 1, wardrobeItemId: 1, usedAt: -1 }`
  - `{ userId: 1, usedAt: -1 }`

#### `GroupEvent` & `GroupEventMember`
- **Files:** `src/models/GroupEvent.ts`, `src/models/GroupEventMember.ts`
- **Collections:** `groupevents`, `groupeventmembers`
- **Fields in `GroupEvent`:** `creatorId`, `title`, `description`, `eventType`, `startsAt`, `endsAt`, `location`, `dressCode`, `visibility`, `maxMembers`, `isCancelled`.
- **Fields in `GroupEventMember`:** `groupEventId`, `userId`, `role` (`"organizer"`, `"member"`), `status` (`"invited"`, `"accepted"`, `"declined"`), `rsvp` (`"attending"`, `"not-attending"`, `"maybe"`).
- **Indexes:**
  - `GroupEvent`: `{ creatorId: 1, startsAt: 1 }`
  - `GroupEventMember`: `{ groupEventId: 1, userId: 1 }` (Unique constraint)

#### `OutfitPoll`, `OutfitPollOption`, `OutfitPollVote`
- **Files:** `src/models/OutfitPoll.ts`, `src/models/OutfitPollOption.ts`, `src/models/OutfitPollVote.ts`
- **Collections:** `outfitpolls`, `outfitpolloptions`, `outfitpollvotes`
- **Key Relationships:** Polls contain options linked via `pollId`; Votes enforce `{ pollId: 1, userId: 1 }` uniqueness when `allowMultipleVotes: false`.

#### `OutfitShare`, `SocialComment`, `SocialLike`, `ShareRecipient`
- **Files:** `src/models/OutfitShare.ts`, `src/models/SocialComment.ts`, `src/models/SocialLike.ts`, `src/models/ShareRecipient.ts`
- **Key Fields & Constraints:**
  - `SocialLike`: `{ postId: 1, userId: 1 }` (Unique constraint — avoids duplicate likes).
  - `OutfitShare`: `{ visibility: 1, isActive: 1, createdAt: -1 }` (Feed index).

#### `ShoppingRecommendation`
- **File:** `src/models/ShoppingRecommendation.ts`
- **Collection Name:** `shoppingrecommendations`
- **Fields:** `userId`, `productName`, `brand`, `description`, `category`, `color`, `style`, `price`, `currency`, `productUrl`, `imageUrl`, `source` (`"wardrobe_gap"`, `"trend"`, `"ai_stylist"`, `"manual"`), `status` (`"suggested"`, `"saved"`, `"purchased"`, `"dismissed"`), `relatedWardrobeItemIds`.
- **Indexes:**
  - `{ userId: 1, status: 1, createdAt: -1 }`

#### `FashionTrend` & `UserTrendInteraction`
- **Files:** `src/models/FashionTrend.ts`, `src/models/UserTrendInteraction.ts`
- **Fields:** Trend metadata, `popularityScore` (0–100), `seasons`, `tags`, `colors`.
- **Indexes:** `{ popularityScore: -1, createdAt: -1 }`.

#### `Venue` & `VenueIntelligence`
- **Files:** `src/models/Venue.ts`, `src/models/VenueIntelligence.ts`
- **Fields:** Venue coordinates, `venueType`, `dressCode`, `indoor` boolean, recommended clothing guidelines, and weather alerts.

#### `UserVibe`
- **File:** `src/models/UserVibe.ts`
- **Fields:** `userId`, `mood`, `preferredStyles`, `preferredColors`, `isActive`.
- **Indexes:** `{ userId: 1, isActive: 1 }`.

#### `WeatherSnapshot`
- **File:** `src/models/WeatherSnapshot.ts`
- **Collection Name:** `weathersnapshots`
- **Fields:** `userId`, `city`, `country`, `temperatureCelsius`, `feelsLikeCelsius`, `condition`, `humidity`, `windSpeedKmh`, `recordedAt`, `expiresAt`.
- **Indexes:**
  - `{ city: 1, recordedAt: -1 }` (City cache index)
  - `{ expiresAt: 1 }` (TTL index: `{ expireAfterSeconds: 0 }` — auto-purges stale weather)

---

## 3. Schema Inconsistency Analysis & Resolutions

During the architectural audit, two schema discrepancies were identified and resolved:

1. **`Outfit` Garment Array Field Naming Discrepancy:**
   - **Problem:** The original database model declared `wardrobeItemIds: [ObjectId]`, while API validators and service methods expected `clothingItemIds: [ObjectId]`.
   - **Resolution:** `src/models/Outfit.ts` was updated to support both `wardrobeItemIds` and `clothingItemIds` as synchronized fields. A pre-validation hook automatically synchronizes them if one is supplied, and `outfits.service.ts` populates both attributes simultaneously. This guarantees zero breaking changes across existing endpoints.

2. **Duplicate Schema Indexes:**
   - **Problem:** Multiple schemas had redundant inline index definitions (e.g. `userId: { index: true }`) combined with compound indexes (e.g. `schema.index({ userId: 1, createdAt: -1 })`), causing MongoDB to allocate redundant B-tree index storage.
   - **Resolution:** Redundant single-field indexes were removed across 18 schemas while preserving compound indexes and unique constraints.

---

## 4. Architectural Recommendations

1. **Add Read Replicas for Social Feeds:** If public outfit sharing volume grows, configure Mongoose read preferences to secondary nodes (`readPreference: "secondaryPreferred"`) for `OutfitShare.find({ visibility: "public" })`.
2. **Implement MongoDB Sharding Key:** For enterprise scale, shard `WardrobeItem`, `OutfitHistory`, and `AIMessage` collections hashed on `{ userId: "hashed" }`.
3. **Automate GridFS Chunk Defragmentation:** Implement a periodic cleanup script to verify no orphaned chunks exist in `wardrobeImages.chunks` if an image deletion stream is interrupted.

