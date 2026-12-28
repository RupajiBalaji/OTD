# 06. Wardrobe & GridFS Image Storage Test Report

**Test Database:** `ai_fashion_companion_test` (isolated)  
**GridFS Bucket:** `wardrobeImages` (`wardrobeImages.files`, `wardrobeImages.chunks`)  
**Test Image:** Valid 22-byte minimal JPEG binary (`FF D8 FF E0 ... FF D9`, `image/jpeg`)

---

## 1. Wardrobe CRUD & Ownership Tests

| Test Case | Endpoint | Expected | Actual | Status | Verification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Reject missing required fields | `POST /api/wardrobe` | 400 | 400 | **PASS** | Strict Zod schema rejected empty payload. |
| Create wardrobe item | `POST /api/wardrobe` | 201 | 201 | **PASS** | Persisted in `wardrobe_items` with `userId` ownership. |
| List user wardrobe items | `GET /api/wardrobe?page=1&limit=10` | 200 | 200 | **PASS** | Returned exact 2 items created for User A. |
| Reject invalid ObjectId | `GET /api/wardrobe/invalid-id-123` | 400 | 400 | **PASS** | ObjectId validator rejected malformed ID. |
| Nonexistent item returns 404 | `GET /api/wardrobe/65f1a2b3c4d5e6f7a8b9c0ff` | 404 | 404 | **PASS** | Returned 404 Not Found. |
| Wrong user ownership isolation | `GET /api/wardrobe/:id` (User B) | 404 | 404 | **PASS** | User B cannot access User A's wardrobe item. |
| Update wardrobe item | `PATCH /api/wardrobe/:id` | 200 | 200 | **PASS** | Updated `color` and `notes` in MongoDB. |

---

## 2. MongoDB GridFS Image Storage Verification

| Test Case | Endpoint | Expected | Actual | Status | GridFS Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Upload image to GridFS | `POST /api/wardrobe/:id/image` | 200 | 200 | **PASS** | Created document in `wardrobeImages.files` (`length: 22`, `metadata.contentType: "image/jpeg"`) and 1 chunk in `wardrobeImages.chunks`; linked `imageFileId` on `wardrobe_items`. |
| Retrieve image without auth | `GET /api/wardrobe/images/:fileId` | 200 (intended) / 401 (actual) | 401 | **KNOWN ISSUE** | `wardrobeRoutes` is mounted before `wardrobeImageRoutes` in `src/app.ts` and applies `router.use(authMiddleware)` globally to `/api/wardrobe`. Documented in `10_KNOWN_ISSUES_AND_BLOCKERS.md`. |
| Retrieve image stream (authenticated) | `GET /api/wardrobe/images/:fileId` | 200 | 200 | **PASS** | Streamed exact `22` bytes with `Content-Type: image/jpeg`. |
| Delete image from GridFS | `DELETE /api/wardrobe/:id/image` | 200 | 200 | **PASS** | Removed file from `wardrobeImages.files` and chunks from `wardrobeImages.chunks`; verified `gfsAfterDel === null`. |
