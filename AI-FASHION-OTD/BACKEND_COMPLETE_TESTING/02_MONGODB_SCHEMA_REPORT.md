# 02. MongoDB Schema Report (32 Mongoose Models + GridFS)

**Generated:** 2026-12-01T08:33:28.565Z  
**Total Mongoose Models:** 32  
**GridFS Bucket:** `wardrobeImages` (`wardrobeImages.files`, `wardrobeImages.chunks`)  

> Every field, type, constraint, reference, and index below was extracted directly by introspecting the compiled Mongoose schemas in `dist/models/`.

## AIConversation (`ai_conversations`)
- **Source File:** `src/models/AIConversation.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 7

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `title` | `String` | Yes | No | `"New conversation"` | — | — |
| `status` | `String` | Yes | No | `"active"` | — | enum: active, archived |
| `lastMessageAt` | `Date` | No | No | `null` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"status":1,"lastMessageAt":-1,"updatedAt":-1}` 

---

## AIMessage (`ai_messages`)
- **Source File:** `src/models/AIMessage.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 14

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `conversationId` | `String` | Yes | No | — | — | — |
| `role` | `String` | Yes | No | — | — | enum: user, assistant, system |
| `content` | `String` | Yes | No | — | — | — |
| `aiProvider` | `String` | No | No | — | — | — |
| `modelName` | `String` | No | No | — | — | — |
| `promptTokens` | `Number` | No | No | — | — | min: 0 |
| `completionTokens` | `Number` | No | No | — | — | min: 0 |
| `responseTimeMs` | `Number` | No | No | — | — | min: 0 |
| `metadata` | `Mixed` | No | No | — | — | — |
| `isDeleted` | `Boolean` | No | No | `false` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"conversationId":1,"createdAt":1}` 

---

## Avatar (`avatars`)
- **Source File:** `src/models/Avatar.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 10

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | Yes | — | `User` | — |
| `imageFileId` | `ObjectId` | No | No | — | — | — |
| `imageUrl` | `String` | No | No | — | — | — |
| `source` | `String` | Yes | No | `"upload"` | — | enum: upload, generated, preset |
| `displayName` | `String` | No | No | `""` | — | — |
| `metadata` | `Mixed` | No | No | — | — | — |
| `isActive` | `Boolean` | No | No | `true` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1}` options: `{"unique":true}`

---

## Event (`events`)
- **Source File:** `src/models/Event.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 11

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `title` | `String` | Yes | No | — | — | — |
| `description` | `String` | No | No | `""` | — | — |
| `eventType` | `String` | Yes | No | — | — | — |
| `date` | `Date` | Yes | No | — | — | — |
| `location` | `String` | No | No | `""` | — | — |
| `dressCode` | `String` | No | No | `"casual"` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |
| `__v` | `Number` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"date":1}` 

---

## FashionTrend (`fashion_trends`)
- **Source File:** `src/models/FashionTrend.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 18

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `name` | `String` | Yes | No | — | — | — |
| `slug` | `String` | Yes | Yes | — | — | — |
| `description` | `String` | Yes | No | — | — | — |
| `category` | `String` | Yes | No | — | — | enum: clothing, colors, footwear, accessories, hairstyles, patterns, fabrics, styling, other |
| `season` | `String` | No | No | `"all-season"` | — | — |
| `year` | `Number` | No | No | `"[Function]"` | — | min: 2000; max: 2100 |
| `colors` | `Array` | No | No | `[]` | — | — |
| `tags` | `Array` | No | No | `[]` | — | — |
| `imageUrl` | `String` | No | No | — | — | — |
| `sourceName` | `String` | No | No | — | — | — |
| `sourceUrl` | `String` | No | No | — | — | — |
| `popularityScore` | `Number` | No | No | `0` | — | min: 0; max: 100 |
| `startsAt` | `Date` | No | No | — | — | — |
| `endsAt` | `Date` | No | No | — | — | — |
| `isActive` | `Boolean` | No | No | `true` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"slug":1}` options: `{"unique":true}`
- `{"category":1,"isActive":1}` 
- `{"year":-1,"popularityScore":-1}` 

---

## GroupEvent (`group_events`)
- **Source File:** `src/models/GroupEvent.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 16

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `creatorId` | `ObjectId` | Yes | No | — | `User` | — |
| `title` | `String` | Yes | No | — | — | — |
| `description` | `String` | No | No | `""` | — | — |
| `eventType` | `String` | Yes | No | `"other"` | — | enum: party, wedding, birthday, travel, work, festival, photoshoot, casual, other |
| `startsAt` | `Date` | Yes | No | — | — | — |
| `endsAt` | `Date` | No | No | — | — | — |
| `location` | `String` | No | No | `""` | — | — |
| `venueId` | `ObjectId` | No | No | — | `Venue` | — |
| `dressCode` | `String` | No | No | `"casual"` | — | — |
| `visibility` | `String` | Yes | No | `"invite-only"` | — | enum: private, invite-only, public |
| `maxMembers` | `Number` | No | No | `20` | — | min: 2; max: 1000 |
| `isCancelled` | `Boolean` | No | No | `false` | — | — |
| `cancelledAt` | `Date` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"creatorId":1,"startsAt":1}` 
- `{"visibility":1,"startsAt":1}` 

---

## GroupEventMember (`group_event_members`)
- **Source File:** `src/models/GroupEventMember.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 12

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `groupEventId` | `ObjectId` | Yes | No | — | `GroupEvent` | — |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `role` | `String` | Yes | No | `"member"` | — | enum: organizer, member |
| `status` | `String` | Yes | No | `"invited"` | — | enum: invited, accepted, declined, removed |
| `rsvp` | `String` | Yes | No | `"pending"` | — | enum: pending, attending, not-attending, maybe |
| `invitedBy` | `ObjectId` | No | No | — | `User` | — |
| `invitedAt` | `Date` | No | No | `"[Function]"` | — | — |
| `respondedAt` | `Date` | No | No | — | — | — |
| `joinedAt` | `Date` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"groupEventId":1,"userId":1}` options: `{"unique":true}`
- `{"userId":1,"status":1}` 

---

## Outfit (`outfits`)
- **Source File:** `src/models/Outfit.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 14

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `name` | `String` | Yes | No | — | — | — |
| `description` | `String` | No | No | `""` | — | — |
| `wardrobeItemIds` | `Array` | No | No | `[]` | — | — |
| `clothingItemIds` | `Array` | No | No | `[]` | — | — |
| `occasion` | `String` | No | No | `"casual"` | — | — |
| `style` | `String` | No | No | `"casual"` | — | enum: casual, formal, smart-casual, streetwear, sporty, traditional, party, minimalist, other |
| `season` | `String` | No | No | `"all-season"` | — | enum: spring, summer, autumn, winter, all-season |
| `isFavorite` | `Boolean` | No | No | `false` | — | — |
| `notes` | `String` | No | No | `""` | — | — |
| `wornAt` | `Date` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"createdAt":-1}` 
- `{"userId":1,"isFavorite":1}` 

---

## OutfitGeneration (`outfit_generations`)
- **Source File:** `src/models/OutfitGeneration.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 16

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `occasion` | `String` | No | No | `"casual"` | — | — |
| `requestedStyle` | `String` | No | No | `"casual"` | — | — |
| `season` | `String` | No | No | `"all-season"` | — | — |
| `wardrobeItemIds` | `Array` | No | No | `[]` | — | — |
| `generatedOutfits` | `Array` | No | No | `[]` | — | — |
| `status` | `String` | Yes | No | `"pending"` | — | enum: pending, processing, completed, failed |
| `aiProvider` | `String` | No | No | — | — | — |
| `modelName` | `String` | No | No | — | — | — |
| `promptVersion` | `String` | No | No | — | — | — |
| `errorMessage` | `String` | No | No | — | — | — |
| `generatedAt` | `Date` | No | No | — | — | — |
| `processingTimeMs` | `Number` | No | No | — | — | min: 0 |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"createdAt":-1}` 
- `{"userId":1,"status":1}` 

---

## OutfitHistory (`outfit_histories`)
- **Source File:** `src/models/OutfitHistory.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 12

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `outfitId` | `ObjectId` | No | No | — | `Outfit` | — |
| `outfitName` | `String` | No | No | `""` | — | — |
| `wardrobeItemIds` | `Array` | No | No | `[]` | — | — |
| `occasion` | `String` | No | No | `"casual"` | — | — |
| `wornAt` | `Date` | Yes | No | `"[Function]"` | — | — |
| `notes` | `String` | No | No | `""` | — | — |
| `rating` | `Number` | No | No | — | — | min: 1; max: 5 |
| `feedback` | `String` | No | No | `""` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"wornAt":-1}` 
- `{"userId":1,"outfitId":1}` 

---

## OutfitPoll (`outfit_polls`)
- **Source File:** `src/models/OutfitPoll.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 12

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `creatorId` | `ObjectId` | Yes | No | — | `User` | — |
| `title` | `String` | Yes | No | — | — | — |
| `description` | `String` | No | No | `""` | — | — |
| `visibility` | `String` | Yes | No | `"private"` | — | enum: private, followers, public |
| `allowMultipleVotes` | `Boolean` | No | No | `false` | — | — |
| `endsAt` | `Date` | No | No | — | — | — |
| `isClosed` | `Boolean` | No | No | `false` | — | — |
| `closedAt` | `Date` | No | No | — | — | — |
| `totalVotes` | `Number` | No | No | `0` | — | min: 0 |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"creatorId":1,"createdAt":-1}` 
- `{"isClosed":1,"endsAt":1}` 

---

## OutfitPollOption (`outfit_poll_options`)
- **Source File:** `src/models/OutfitPollOption.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 11

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `pollId` | `ObjectId` | Yes | No | — | `OutfitPoll` | — |
| `outfitId` | `ObjectId` | No | No | — | `Outfit` | — |
| `wardrobeItemIds` | `Array` | No | No | `[]` | — | — |
| `label` | `String` | Yes | No | — | — | — |
| `description` | `String` | No | No | `""` | — | — |
| `imageFileId` | `ObjectId` | No | No | — | — | — |
| `voteCount` | `Number` | No | No | `0` | — | min: 0 |
| `position` | `Number` | No | No | `0` | — | min: 0 |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"pollId":1,"position":1}` 
- `{"pollId":1,"createdAt":1}` 

---

## OutfitPollVote (`outfit_poll_votes`)
- **Source File:** `src/models/OutfitPollVote.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 7

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `pollId` | `ObjectId` | Yes | No | — | `OutfitPoll` | — |
| `optionId` | `ObjectId` | Yes | No | — | `OutfitPollOption` | — |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `votedAt` | `Date` | Yes | No | `"[Function]"` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"pollId":1,"optionId":1,"userId":1}` options: `{"unique":true}`
- `{"pollId":1,"votedAt":-1}` 

---

## OutfitRating (`outfit_ratings`)
- **Source File:** `src/models/OutfitRating.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 9

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `outfitId` | `ObjectId` | Yes | No | — | `Outfit` | — |
| `rating` | `Number` | Yes | No | — | — | min: 1; max: 5 |
| `feedback` | `String` | No | No | `""` | — | — |
| `occasion` | `String` | No | No | `"casual"` | — | — |
| `wouldWearAgain` | `Boolean` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1}` 
- `{"outfitId":1}` 
- `{"userId":1,"outfitId":1}` options: `{"unique":true}`
- `{"outfitId":1,"createdAt":-1}` 

---

## OutfitShare (`outfit_shares`)
- **Source File:** `src/models/OutfitShare.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 12

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `outfitId` | `ObjectId` | Yes | No | — | `Outfit` | — |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `title` | `String` | No | No | `""` | — | — |
| `description` | `String` | No | No | `""` | — | — |
| `visibility` | `String` | Yes | No | `"private"` | — | enum: private, followers, public |
| `shareToken` | `String` | No | Yes | — | — | — |
| `isActive` | `Boolean` | No | No | `true` | — | — |
| `expiresAt` | `Date` | No | No | — | — | — |
| `viewCount` | `Number` | No | No | `0` | — | min: 0 |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"shareToken":1}` options: `{"unique":true,"sparse":true}`
- `{"userId":1,"createdAt":-1}` 
- `{"outfitId":1,"isActive":1}` 

---

## Profile (`profiles`)
- **Source File:** `src/models/Profile.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 15

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | Yes | — | `User` | — |
| `displayName` | `String` | No | No | — | — | — |
| `bio` | `String` | No | No | `""` | — | — |
| `avatarFileId` | `ObjectId` | No | No | — | — | — |
| `preferredStyles` | `Array` | No | No | `[]` | — | — |
| `preferredColors` | `Array` | No | No | `[]` | — | — |
| `preferredSeasons` | `Array` | No | No | `[]` | — | — |
| `preferredCategories` | `Array` | No | No | `[]` | — | — |
| `bodyType` | `String` | No | No | — | — | — |
| `heightCm` | `Number` | No | No | — | — | min: 50; max: 300 |
| `fashionGoals` | `Array` | No | No | `[]` | — | — |
| `isProfileComplete` | `Boolean` | No | No | `false` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1}` options: `{"unique":true}`

---

## RefreshToken (`refreshtokens`)
- **Source File:** `src/models/RefreshToken.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 8

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `tokenHash` | `String` | Yes | Yes | — | — | — |
| `expiresAt` | `Date` | Yes | No | — | — | — |
| `revokedAt` | `Date` | No | No | `null` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |
| `__v` | `Number` | No | No | — | — | — |

**Schema Indexes:**
- `{"tokenHash":1}` options: `{"unique":true}`
- `{"expiresAt":1}` options: `{"expireAfterSeconds":0}`

---

## ShareRecipient (`share_recipients`)
- **Source File:** `src/models/ShareRecipient.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 13

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `shareId` | `ObjectId` | Yes | No | — | `OutfitShare` | — |
| `senderId` | `ObjectId` | Yes | No | — | `User` | — |
| `recipientId` | `ObjectId` | Yes | No | — | `User` | — |
| `status` | `String` | Yes | No | `"pending"` | — | enum: pending, accepted, declined, revoked |
| `permission` | `String` | Yes | No | `"view"` | — | enum: view |
| `message` | `String` | No | No | `""` | — | — |
| `sentAt` | `Date` | Yes | No | `"[Function]"` | — | — |
| `respondedAt` | `Date` | No | No | — | — | — |
| `viewedAt` | `Date` | No | No | — | — | — |
| `expiresAt` | `Date` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"shareId":1}` 
- `{"senderId":1}` 
- `{"recipientId":1}` 
- `{"shareId":1,"recipientId":1}` options: `{"unique":true}`
- `{"recipientId":1,"status":1}` 

---

## ShoppingRecommendation (`shopping_recommendations`)
- **Source File:** `src/models/ShoppingRecommendation.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 22

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `productName` | `String` | Yes | No | — | — | — |
| `brand` | `String` | No | No | — | — | — |
| `description` | `String` | No | No | — | — | — |
| `category` | `String` | Yes | No | — | — | — |
| `color` | `String` | No | No | — | — | — |
| `style` | `String` | No | No | — | — | — |
| `season` | `String` | No | No | — | — | — |
| `productUrl` | `String` | Yes | No | — | — | — |
| `imageUrl` | `String` | No | No | — | — | — |
| `price` | `Number` | No | No | — | — | min: 0 |
| `currency` | `String` | No | No | `"INR"` | — | — |
| `source` | `String` | Yes | No | `"ai"` | — | enum: ai, wardrobe_gap, fashion_trend, manual |
| `status` | `String` | Yes | No | `"suggested"` | — | enum: suggested, viewed, saved, purchased, dismissed |
| `recommendationReason` | `String` | No | No | — | — | — |
| `relatedWardrobeItemIds` | `Array` | No | No | — | — | — |
| `relatedTrendId` | `ObjectId` | No | No | — | `FashionTrend` | — |
| `rating` | `Number` | No | No | — | — | min: 1; max: 5 |
| `expiresAt` | `Date` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"status":1,"createdAt":-1}` 
- `{"userId":1,"category":1}` 
- `{"expiresAt":1}` 

---

## SocialComment (`social_comments`)
- **Source File:** `src/models/SocialComment.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 10

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `postId` | `ObjectId` | Yes | No | — | `OutfitShare` | — |
| `parentCommentId` | `ObjectId` | No | No | — | `SocialComment` | — |
| `content` | `String` | Yes | No | — | — | — |
| `likes` | `Array` | No | No | — | — | — |
| `isEdited` | `Boolean` | No | No | `false` | — | — |
| `isDeleted` | `Boolean` | No | No | `false` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"postId":1,"createdAt":-1}` 
- `{"parentCommentId":1,"createdAt":1}` 
- `{"userId":1,"createdAt":-1}` 

---

## SocialLike (`social_likes`)
- **Source File:** `src/models/SocialLike.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 6

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `postId` | `ObjectId` | No | No | — | `OutfitShare` | — |
| `commentId` | `ObjectId` | No | No | — | `SocialComment` | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"postId":1}` options: `{"unique":true,"partialFilterExpression":{"postId":{"$type":"objectId"}}}`
- `{"userId":1,"commentId":1}` options: `{"unique":true,"partialFilterExpression":{"commentId":{"$type":"objectId"}}}`
- `{"postId":1,"createdAt":-1}` 
- `{"commentId":1,"createdAt":-1}` 

---

## User (`users`)
- **Source File:** `src/models/User.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 7

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `name` | `String` | Yes | No | — | — | — |
| `email` | `String` | Yes | Yes | — | — | — |
| `passwordHash` | `String` | Yes | No | — | — | — |
| `isActive` | `Boolean` | No | No | `true` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"email":1}` options: `{"unique":true}`

---

## UserPreference (`user_preferences`)
- **Source File:** `src/models/UserPreference.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 15

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | Yes | — | `User` | — |
| `preferredStyles` | `Array` | No | No | `["casual"]` | — | — |
| `preferredColors` | `Array` | No | No | `[]` | — | — |
| `preferredSeasons` | `Array` | No | No | `["all-season"]` | — | — |
| `preferredCategories` | `Array` | No | No | `[]` | — | — |
| `excludedColors` | `Array` | No | No | `[]` | — | — |
| `budgetMin` | `Number` | No | No | `0` | — | min: 0 |
| `budgetMax` | `Number` | No | No | — | — | min: 0 |
| `preferredFit` | `String` | No | No | `"no-preference"` | — | enum: slim, regular, relaxed, oversized, no-preference |
| `recommendationSettings.useWeather` | `Boolean` | No | No | `true` | — | — |
| `recommendationSettings.considerOccasion` | `Boolean` | No | No | `true` | — | — |
| `recommendationSettings.avoidRecentOutfits` | `Boolean` | No | No | `true` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1}` options: `{"unique":true}`

---

## UserTrendInteraction (`user_trend_interactions`)
- **Source File:** `src/models/UserTrendInteraction.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 7

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `trendId` | `ObjectId` | Yes | No | — | `FashionTrend` | — |
| `interactionType` | `String` | Yes | No | — | — | enum: view, like, save, share, dismiss, click |
| `interactedAt` | `Date` | Yes | No | `"[Function]"` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"interactedAt":-1}` 
- `{"trendId":1,"interactionType":1}` 
- `{"userId":1,"trendId":1,"interactionType":1}` 

---

## UserVibe (`user_vibes`)
- **Source File:** `src/models/UserVibe.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 11

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `mood` | `String` | Yes | No | — | — | enum: casual, confident, elegant, sporty, minimalist, streetwear, romantic, professional, creative, adventurous |
| `preferredStyles` | `Array` | No | No | `[]` | — | — |
| `preferredColors` | `Array` | No | No | `[]` | — | — |
| `preferredSeasons` | `Array` | No | No | `[]` | — | — |
| `occasion` | `String` | No | No | — | — | enum: daily, work, college, party, date, wedding, travel, fitness, special_event |
| `notes` | `String` | No | No | — | — | — |
| `isActive` | `Boolean` | No | No | `true` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"isActive":1,"updatedAt":-1}` 

---

## Venue (`venues`)
- **Source File:** `src/models/Venue.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 19

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `name` | `String` | Yes | No | — | — | — |
| `venueType` | `String` | Yes | No | `"other"` | — | enum: restaurant, cafe, office, college, hotel, wedding_hall, party_hall, outdoor, shopping_mall, other |
| `description` | `String` | No | No | — | — | — |
| `address` | `String` | Yes | No | — | — | — |
| `city` | `String` | No | No | — | — | — |
| `state` | `String` | No | No | — | — | — |
| `country` | `String` | No | No | — | — | — |
| `latitude` | `Number` | No | No | — | — | min: -90; max: 90 |
| `longitude` | `Number` | No | No | — | — | min: -180; max: 180 |
| `dressCode` | `String` | No | No | — | — | — |
| `indoor` | `Boolean` | No | No | `true` | — | — |
| `suitableOccasions` | `Array` | No | No | `[]` | — | — |
| `imageUrl` | `String` | No | No | — | — | — |
| `websiteUrl` | `String` | No | No | — | — | — |
| `createdBy` | `ObjectId` | No | No | — | `User` | — |
| `isActive` | `Boolean` | No | No | `true` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"city":1,"venueType":1,"isActive":1}` 
- `{"createdBy":1,"createdAt":-1}` 

---

## VenueIntelligence (`venue_intelligence`)
- **Source File:** `src/models/VenueIntelligence.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 20

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `venueId` | `ObjectId` | No | No | — | `Venue` | — |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `venueName` | `String` | Yes | No | — | — | — |
| `venueType` | `String` | No | No | — | — | — |
| `occasion` | `String` | No | No | — | — | — |
| `dressCode` | `String` | No | No | — | — | — |
| `recommendedStyles` | `Array` | No | No | `[]` | — | — |
| `recommendedColors` | `Array` | No | No | `[]` | — | — |
| `recommendedClothing` | `Array` | No | No | `[]` | — | — |
| `weatherSummary` | `String` | No | No | — | — | — |
| `temperatureCelsius` | `Number` | No | No | — | — | min: -100; max: 100 |
| `indoor` | `Boolean` | No | No | — | — | — |
| `intelligenceType` | `String` | Yes | No | `"general"` | — | enum: dress_code, weather, occasion, style_recommendation, cultural_guidelines, general |
| `summary` | `String` | Yes | No | — | — | — |
| `recommendations` | `Array` | No | No | `[]` | — | — |
| `source` | `String` | No | No | — | — | — |
| `expiresAt` | `Date` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"createdAt":-1}` 
- `{"venueId":1,"intelligenceType":1}` 
- `{"expiresAt":1}` 

---

## VirtualTryOn (`virtual_try_ons`)
- **Source File:** `src/models/VirtualTryOn.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 13

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `wardrobeItemIds` | `Array` | No | No | — | — | — |
| `tryOnType` | `String` | Yes | No | `"single_item"` | — | enum: single_item, full_outfit |
| `userImageUrl` | `String` | Yes | No | — | — | — |
| `generatedImageUrl` | `String` | No | No | — | — | — |
| `status` | `String` | Yes | No | `"pending"` | — | enum: pending, processing, completed, failed |
| `aiProvider` | `String` | No | No | — | — | — |
| `prompt` | `String` | No | No | — | — | — |
| `errorMessage` | `String` | No | No | — | — | — |
| `processingTimeMs` | `Number` | No | No | — | — | min: 0 |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"createdAt":-1}` 
- `{"userId":1,"status":1}` 

---

## WardrobeGap (`wardrobe_gaps`)
- **Source File:** `src/models/WardrobeGap.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 17

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `category` | `String` | Yes | No | — | — | — |
| `title` | `String` | Yes | No | — | — | — |
| `description` | `String` | Yes | No | — | — | — |
| `reason` | `String` | Yes | No | — | — | — |
| `priority` | `String` | Yes | No | `"medium"` | — | enum: low, medium, high |
| `status` | `String` | Yes | No | `"identified"` | — | enum: identified, recommended, resolved, dismissed |
| `suggestedColors` | `Array` | No | No | `[]` | — | — |
| `suggestedStyles` | `Array` | No | No | `[]` | — | — |
| `suggestedSeasons` | `Array` | No | No | `[]` | — | — |
| `suggestedItemTypes` | `Array` | No | No | `[]` | — | — |
| `relatedEventId` | `ObjectId` | No | No | — | `Event` | — |
| `relatedTrendId` | `ObjectId` | No | No | — | `FashionTrend` | — |
| `lastAnalyzedAt` | `Date` | Yes | No | `"[Function]"` | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"status":1,"priority":1}` 
- `{"userId":1,"category":1}` options: `{"unique":true,"partialFilterExpression":{"status":{"$in":["identified","recommended"]}}}`
- `{"userId":1,"lastAnalyzedAt":-1}` 

---

## WardrobeItem (`wardrobe_items`)
- **Source File:** `src/models/WardrobeItem.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 12

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `name` | `String` | Yes | No | — | — | — |
| `category` | `String` | Yes | No | — | — | enum: tops, bottoms, dresses, outerwear, shoes, accessories, activewear, ethnic-wear, other |
| `color` | `String` | Yes | No | — | — | — |
| `style` | `String` | Yes | No | — | — | enum: casual, formal, smart-casual, streetwear, sporty, traditional, party, minimalist, other |
| `season` | `Array` | Yes | No | — | — | — |
| `brand` | `String` | No | No | — | — | — |
| `notes` | `String` | No | No | — | — | — |
| `imageFileId` | `ObjectId` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1}` 
- `{"category":1}` 
- `{"style":1}` 
- `{"userId":1,"createdAt":-1}` 
- `{"userId":1,"category":1}` 
- `{"userId":1,"name":1}` 

---

## WardrobeUsage (`wardrobe_usage`)
- **Source File:** `src/models/WardrobeUsage.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 10

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | Yes | No | — | `User` | — |
| `wardrobeItemId` | `ObjectId` | Yes | No | — | `WardrobeItem` | — |
| `outfitId` | `ObjectId` | No | No | — | `Outfit` | — |
| `eventId` | `ObjectId` | No | No | — | `Event` | — |
| `occasion` | `String` | Yes | No | `"daily"` | — | enum: daily, work, college, party, date, wedding, travel, fitness, special_event, other |
| `usedAt` | `Date` | Yes | No | `"[Function]"` | — | — |
| `notes` | `String` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"userId":1,"usedAt":-1}` 
- `{"wardrobeItemId":1,"usedAt":-1}` 
- `{"outfitId":1,"usedAt":-1}` 
- `{"userId":1,"occasion":1,"usedAt":-1}` 

---

## WeatherSnapshot (`weather_snapshots`)
- **Source File:** `src/models/WeatherSnapshot.ts`
- **Timestamps:** `true`
- **Total Schema Paths:** 17

| Field | Type | Required | Unique | Default | Ref | Enum / Constraints |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | No | No | — | `User` | — |
| `city` | `String` | Yes | No | — | — | — |
| `country` | `String` | No | No | — | — | — |
| `latitude` | `Number` | No | No | — | — | min: -90; max: 90 |
| `longitude` | `Number` | No | No | — | — | min: -180; max: 180 |
| `temperatureCelsius` | `Number` | Yes | No | — | — | min: -100; max: 70 |
| `feelsLikeCelsius` | `Number` | No | No | — | — | min: -100; max: 70 |
| `humidity` | `Number` | No | No | — | — | min: 0; max: 100 |
| `windSpeedKmh` | `Number` | No | No | — | — | min: 0 |
| `precipitationProbability` | `Number` | No | No | — | — | min: 0; max: 100 |
| `condition` | `String` | Yes | No | `"unknown"` | — | enum: sunny, cloudy, partly_cloudy, rainy, stormy, windy, snowy, foggy, humid, unknown |
| `description` | `String` | No | No | — | — | — |
| `recordedAt` | `Date` | Yes | No | `"[Function]"` | — | — |
| `expiresAt` | `Date` | No | No | — | — | — |
| `_id` | `ObjectId` | No | No | — | — | — |
| `createdAt` | `Date` | No | No | — | — | — |
| `updatedAt` | `Date` | No | No | — | — | — |

**Schema Indexes:**
- `{"city":1,"country":1,"recordedAt":-1}` 
- `{"userId":1,"recordedAt":-1}` 
- `{"expiresAt":1}` options: `{"expireAfterSeconds":0}`

---

