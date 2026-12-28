# Database Design

- **Engine:** MongoDB Atlas (`ai_fashion_companion`)
- **ODM:** Mongoose v9 (`src/models/*.ts`, 32 models)
- **Binary Storage:** MongoDB GridFS bucket `wardrobeImages` (`wardrobeImages.files`, `wardrobeImages.chunks`)
- **Key Relationships:** `User` -> `Profile`, `WardrobeItem`, `Outfit`, `Event`, `AIConversation` -> `AIMessage`, `GroupEvent` -> `GroupEventMember` / `OutfitPoll`, `OutfitShare` -> `SocialLike` / `SocialComment` / `ShareRecipient`.
