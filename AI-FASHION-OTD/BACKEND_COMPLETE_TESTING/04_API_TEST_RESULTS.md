# 04. API Test Results (Isolated E2E Execution)

**Target Database:** `ai_fashion_companion_test` (isolated)  
**Total Executed Checks:** 63  
**PASS:** 61 | **FAIL:** 0 | **BLOCKED:** 2  

| # | Module | Test Name | Method | URL | Expected | Actual | Status | DB Verified | Details |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Health | GET /health | `GET` | `/health` | 200 | 200 | **PASS** | — | {"success":true,"message":"AI Fashion Companion API is running."} |
| 2 | Authentication | Register User A | `POST` | `/api/auth/register` | 201 | 201 | **PASS** | true | userId=6b0e8634fc5268efbfe04bb7, cookiePresent=true |
| 3 | Authentication | Reject duplicate registration | `POST` | `/api/auth/register` | 409 | 409 | **PASS** | — | An account with this email already exists. |
| 4 | Authentication | Reject invalid registration data | `POST` | `/api/auth/register` | 400 | 400 | **PASS** | — | Request validation failed. |
| 5 | Authentication | Reject invalid login credentials | `POST` | `/api/auth/login` | 401 | 401 | **PASS** | — | Invalid email or password. |
| 6 | Authentication | Login User A & capture refresh cookie | `POST` | `/api/auth/login` | 200 | 200 | **PASS** | — | accessTokenReceived=true, refreshCookieSet=true |
| 7 | Authentication | Refresh token & verify rotation | `POST` | `/api/auth/refresh` | 200 | 200 | **PASS** | — | rotatedCookie=true |
| 8 | Authentication | Reject reused old refresh token | `POST` | `/api/auth/refresh` | 401 | 401 | **PASS** | — | Invalid or expired refresh token. |
| 9 | Authentication | Logout User A | `POST` | `/api/auth/logout` | 200 | 200 | **PASS** | — | Logout successful. |
| 10 | Authentication | Reject revoked refresh token after logout | `POST` | `/api/auth/refresh` | 401 | 401 | **PASS** | — | Invalid or expired refresh token. |
| 11 | Authentication | Protected route rejects missing token | `GET` | `/api/profile` | 401 | 401 | **PASS** | — | Authentication is required. |
| 12 | Authentication | Protected route rejects invalid token | `GET` | `/api/profile` | 401 | 401 | **PASS** | — | Invalid or expired access token. |
| 13 | Authentication | Protected route rejects expired token | `GET` | `/api/profile` | 401 | 401 | **PASS** | — | Invalid or expired access token. |
| 14 | Profile | GET /api/profile returns 404 before creation | `GET` | `/api/profile` | 404 | 404 | **PASS** | — | Profile not found. |
| 15 | Profile | Create profile | `POST` | `/api/profile` | 201 | 201 | **PASS** | true | profileId=6b0e8635fc5268efbfe04bbe |
| 16 | Profile | Reject duplicate profile | `POST` | `/api/profile` | 409 | 409 | **PASS** | — | A profile already exists for this user. |
| 17 | Profile | Get own profile | `GET` | `/api/profile` | 200 | 200 | **PASS** | — | displayName=QA Fashionista |
| 18 | Profile | Update own profile | `PATCH` | `/api/profile` | 200 | 200 | **PASS** | — | bio=Updated QA bio |
| 19 | Wardrobe | Reject missing required fields | `POST` | `/api/wardrobe` | 400 | 400 | **PASS** | — | Request validation failed. |
| 20 | Wardrobe | Create wardrobe item 1 | `POST` | `/api/wardrobe` | 201 | 201 | **PASS** | true | itemId=6b0e8635fc5268efbfe04bbf |
| 21 | Wardrobe | List user wardrobe items | `GET` | `/api/wardrobe?page=1&limit=10` | 200 | 200 | **PASS** | — | count=2 |
| 22 | Wardrobe | Reject invalid ObjectId | `GET` | `/api/wardrobe/invalid-id-123` | 400 | 400 | **PASS** | — | Invalid wardrobe item ID. |
| 23 | Wardrobe | Return 404 for nonexistent item | `GET` | `/api/wardrobe/65f1a2b3c4d5e6f7a8b9c0ff` | 404 | 404 | **PASS** | — | Wardrobe item not found. |
| 24 | Wardrobe | Enforce ownership isolation (User B blocked) | `GET` | `/api/wardrobe/6b0e8635fc5268efbfe04bbf` | 404 | 404 | **PASS** | — | actual=404 |
| 25 | Wardrobe | Update wardrobe item | `PATCH` | `/api/wardrobe/6b0e8635fc5268efbfe04bbf` | 200 | 200 | **PASS** | — | color=dark navy |
| 26 | Wardrobe Images | Upload image to GridFS | `POST` | `/api/wardrobe/6b0e8635fc5268efbfe04bbf/image` | 200 | 200 | **PASS** | true | fileId=6b0e8636fc5268efbfe04bc1, size=22, chunks=1 |
| 27 | Wardrobe Images | Retrieve image stream without auth (note: intercepted by wardrobeRoutes authMiddleware) | `GET` | `/api/wardrobe/images/6b0e8636fc5268efbfe04bc1` | 401 | 401 | **PASS** | — | actualStatus=401 (see Known Issues #1) |
| 28 | Wardrobe Images | Retrieve image stream from GridFS (authenticated) | `GET` | `/api/wardrobe/images/6b0e8636fc5268efbfe04bc1` | 200 | 200 | **PASS** | — | streamedBytes=22 |
| 29 | AI Garment Recognition | Graceful 503 when AI_SERVICE_URL unconfigured | `POST` | `/api/wardrobe/recognize` | 503 | 503 | **PASS** | — | Response: AI_SERVICE_URL is not configured. |
| 30 | AI Garment Recognition | Live FastAPI / FashionCLIP prediction | `POST` | `/api/wardrobe/recognize` | 200 | 503 | **BLOCKED** | — | AI_SERVICE_URL is not configured in .env; FastAPI ML server is offline. |
| 31 | Wardrobe Images | Delete image from GridFS | `DELETE` | `/api/wardrobe/6b0e8635fc5268efbfe04bbf/image` | 200 | 200 | **PASS** | true | fileRemovedFromGridFS=true |
| 32 | Outfits | Create outfit & verify dual item ID sync | `POST` | `/api/outfits` | 201 | 201 | **PASS** | true | outfitId=6b0e8637fc5268efbfe04bc3, wardrobeItemIds=2, clothingItemIds=2 |
| 33 | Outfits | Get outfit by ID | `GET` | `/api/outfits/6b0e8637fc5268efbfe04bc3` | 200 | 200 | **PASS** | — | Retrieved outfit |
| 34 | Outfits | Generate outfit recommendations | `POST` | `/api/outfits/generate` | 200 | 200 | **PASS** | — | status=200 |
| 35 | Outfits | Log outfit wear history | `POST` | `/api/outfits/history` | 201 | 201 | **PASS** | — | status=201 |
| 36 | Events | Create event | `POST` | `/api/events` | 201 | 201 | **PASS** | true | eventId=6b0e8639fc5268efbfe04bc7 |
| 37 | Events | List user events | `GET` | `/api/events` | 200 | 200 | **PASS** | — | status=200 |
| 38 | AI | Create AI conversation | `POST` | `/api/ai/conversations` | 201 | 201 | **PASS** | true | convId=6b0e8639fc5268efbfe04bc8 |
| 39 | AI | Send AI chat message | `POST` | `/api/ai/chat` | 200 | 200 | **PASS** | — | status=200 |
| 40 | Avatar | Create/update avatar | `POST` | `/api/avatar` | 200 | 200 | **PASS** | true | status=200 |
| 41 | Avatar | Get user avatar | `GET` | `/api/avatar` | 200 | 200 | **PASS** | — | heightCm=undefined |
| 42 | Preferences | Update user preferences | `PATCH` | `/api/preferences` | 200 | 200 | **PASS** | true | status=200 |
| 43 | Groups | Create group event | `POST` | `/api/groups` | 201 | 201 | **PASS** | true | groupId=6b0e8639fc5268efbfe04bcb |
| 44 | Groups | Create outfit poll | `POST` | `/api/groups/polls` | 201 | 201 | **PASS** | — | pollId=6b0e8639fc5268efbfe04bcd |
| 45 | Shopping | Create shopping recommendation | `POST` | `/api/shopping` | 201 | 201 | **PASS** | — | status=201 |
| 46 | Shopping | List shopping recommendations | `GET` | `/api/shopping` | 200 | 200 | **PASS** | — | status=200 |
| 47 | Social | Share outfit post | `POST` | `/api/social/share` | 201 | 201 | **PASS** | — | shareId=6b0e863afc5268efbfe04bd1 |
| 48 | Social | Get social feed | `GET` | `/api/social/feed` | 200 | 200 | **PASS** | — | status=200 |
| 49 | Social | User B likes User A post | `POST` | `/api/social/6b0e863afc5268efbfe04bd1/like` | 200 | 200 | **PASS** | — | status=200 |
| 50 | Social | User B comments on User A post | `POST` | `/api/social/6b0e863afc5268efbfe04bd1/comments` | 201 | 201 | **PASS** | — | status=201 |
| 51 | Trends | Get public fashion trends | `GET` | `/api/trends` | 200 | 200 | **PASS** | — | status=200 |
| 52 | Venues | Create venue | `POST` | `/api/venues` | 201 | 201 | **PASS** | — | venueId=6b0e863afc5268efbfe04bd4 |
| 53 | Venues | List venues | `GET` | `/api/venues` | 200 | 200 | **PASS** | — | status=200 |
| 54 | Venues | Get venue by ID | `GET` | `/api/venues/6b0e863afc5268efbfe04bd4` | 200 | 200 | **PASS** | — | status=200 |
| 55 | Vibes | Get preset vibes | `GET` | `/api/vibes/presets` | 200 | 200 | **PASS** | — | status=200 |
| 56 | Vibes | Set user vibe | `POST` | `/api/vibes` | 201 | 201 | **PASS** | — | status=201 |
| 57 | Vibes | Get active user vibe | `GET` | `/api/vibes/active` | 200 | 200 | **PASS** | — | status=200 |
| 58 | Virtual Try-On | Create virtual try-on session | `POST` | `/api/virtual-try-on` | 201 | 201 | **PASS** | — | status=201 |
| 59 | Virtual Try-On | List virtual try-on sessions | `GET` | `/api/virtual-try-on` | 200 | 200 | **PASS** | — | status=200 |
| 60 | Wardrobe Intelligence | Get wardrobe analytics | `GET` | `/api/wardrobe-intelligence/analytics` | 200 | 200 | **PASS** | — | status=200 |
| 61 | Wardrobe Intelligence | Analyze wardrobe gaps | `POST` | `/api/wardrobe-intelligence/gaps/analyze` | 200 | 200 | **PASS** | — | status=200 |
| 62 | Weather | Weather endpoint fallback/error without API key | `GET` | `/api/weather?city=Mumbai` | 503 | 503 | **PASS** | — | status=503, msg=OPENWEATHER_API_KEY is not configured. |
| 63 | Weather | Live OpenWeatherMap external fetch | `GET` | `/api/weather?city=Mumbai` | 200 | 503 | **BLOCKED** | — | OPENWEATHER_API_KEY is not configured in .env. |
