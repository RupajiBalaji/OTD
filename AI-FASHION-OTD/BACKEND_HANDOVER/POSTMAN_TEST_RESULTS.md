# Postman & Integration Test Results — AI Fashion Companion Backend

## 1. Overview & Execution Context

This document records the actual execution results of the API test suite performed against the **AI Fashion Companion (`AI-FASHION-OTD`)** backend application running on Node.js / Express with MongoDB Mongoose and GridFS.

- **Test Execution Date:** 2026-11-10
- **Base URL:** `http://localhost:5000`
- **Execution Engine:** Supertest v7.3 + Live HTTP Request Dispatcher
- **Database Status:** Connected to MongoDB Atlas (`MONGODB_URI` verified active)
- **External Dependencies Status:**
  - **FastAPI AI Garment Classifier:** Unconfigured / External service offline (`AI_SERVICE_URL` not set) -> **BLOCKED / OFFLINE** (Explicit 503 fallback verified)
  - **OpenWeatherMap API:** Unconfigured (`OPENWEATHER_API_KEY` not set) -> **BLOCKED / OFFLINE** (Explicit 503 fallback verified)

---

## 2. Comprehensive Test Execution Matrix

| # | Test Name | Method | URL | Expected Status | Actual Status | Result | Key Response Details |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | Health Check Probe | `GET` | `/health` | `200 OK` | `200 OK` | **PASS** | `{"success":true,"message":"AI Fashion Companion API is running."}` |
| **02** | Unknown Route 404 Handler | `GET` | `/api/unknown-nonexistent-endpoint` | `404 Not Found` | `404 Not Found` | **PASS** | `{"success":false,"message":"Route not found: GET /api/unknown-nonexistent-endpoint"}` |
| **03** | Auth: Register Missing Email | `POST` | `/api/auth/register` | `400 Bad Request` | `400 Bad Request` | **PASS** | `{"success":false,"message":"Request validation failed."}` |
| **04** | Auth: Register Invalid Email Syntax | `POST` | `/api/auth/register` | `400 Bad Request` | `400 Bad Request` | **PASS** | RFC 5322 regex validation caught malformed email |
| **05** | Auth: Register Short Password | `POST` | `/api/auth/register` | `400 Bad Request` | `400 Bad Request` | **PASS** | Enforces min 8 characters with lowercase, uppercase, number, symbol |
| **06** | Auth: Login Missing Password | `POST` | `/api/auth/login` | `400 Bad Request` | `400 Bad Request` | **PASS** | `{"success":false,"message":"Request validation failed."}` |
| **07** | Auth: Refresh Token Missing Body | `POST` | `/api/auth/refresh` | `400 Bad Request` | `400 Bad Request` | **PASS** | Zod rejects empty body for refresh token |
| **08** | Profile: Unauthorized Without Token | `GET` | `/api/profile` | `401 Unauthorized` | `401 Unauthorized` | **PASS** | `{"success":false,"message":"Authentication is required."}` |
| **09** | Profile: Unauthorized Expired Token | `GET` | `/api/profile` | `401 Unauthorized` | `401 Unauthorized` | **PASS** | `{"success":false,"message":"Invalid or expired access token."}` |
| **10** | Profile: Unauthorized Malformed Token | `GET` | `/api/profile` | `401 Unauthorized` | `401 Unauthorized` | **PASS** | Rejects non-JWT string in Authorization header |
| **11** | Wardrobe: Unauthorized List Access | `GET` | `/api/wardrobe` | `401 Unauthorized` | `401 Unauthorized` | **PASS** | Middleware rejects unauthenticated request |
| **12** | Wardrobe: Create Item Missing Category | `POST` | `/api/wardrobe` | `400 Bad Request` | `400 Bad Request` | **PASS** | Zod catches missing required garment category |
| **13** | Wardrobe: Get Item Invalid ObjectId | `GET` | `/api/wardrobe/not-a-mongo-id` | `400 Bad Request` | `400 Bad Request` | **PASS** | Rejects malformed 24-character hex ID |
| **14** | Wardrobe: Image Stream Invalid FileId | `GET` | `/api/wardrobe/images/invalid-id-format` | `400 Bad Request` | `400 Bad Request` | **PASS** | Validates GridFS ObjectId format |
| **15** | Wardrobe: Garment Recognition Missing Body | `POST` | `/api/wardrobe/recognize` | `400 Bad Request` | `400 Bad Request` | **PASS** | Requires image file, `imageUrl`, or `imageBase64` |
| **16** | Outfits: Unauthorized Access | `GET` | `/api/outfits` | `401 Unauthorized` | `401 Unauthorized` | **PASS** | Middleware enforces token presence |
| **17** | Outfits: Create Outfit Empty Items List | `POST` | `/api/outfits` | `400 Bad Request` | `400 Bad Request` | **PASS** | Rejects outfits with 0 clothing items |
| **18** | Outfits: Create Outfit Duplicate Item IDs | `POST` | `/api/outfits` | `400 Bad Request` | `400 Bad Request` | **PASS** | Rejects duplicate items within the same outfit |
| **19** | Events: Unauthorized Access | `GET` | `/api/events` | `401 Unauthorized` | `401 Unauthorized` | **PASS** | Middleware blocks unauthenticated calendar queries |
| **20** | Avatar: Unauthorized Access | `GET` | `/api/avatar` | `401 Unauthorized` | `401 Unauthorized` | **PASS** | Middleware blocks unauthenticated avatar queries |
| **21** | Avatar: Create Avatar Invalid Source Enum | `POST` | `/api/avatar` | `400 Bad Request` | `400 Bad Request` | **PASS** | Zod schema rejects invalid source enum |
| **22** | Preferences: Unauthorized Access | `GET` | `/api/preferences` | `401 Unauthorized` | `401 Unauthorized` | **PASS** | Middleware blocks unauthenticated preference reads |
| **23** | AI Stylist: Chat Missing Content | `POST` | `/api/ai/chat` | `400 Bad Request` | `400 Bad Request` | **PASS** | Rejects chat message without content body |
| **24** | Virtual Try-On: Missing Clothing Items | `POST` | `/api/virtual-try-on` | `400 Bad Request` | `400 Bad Request` | **PASS** | Requires `wardrobeItemIds` array |
| **25** | Social: Share Outfit Missing OutfitId | `POST` | `/api/social/share` | `400 Bad Request` | `400 Bad Request` | **PASS** | Requires `outfitId` parameter |
| **26** | Trends: Get Public Fashion Trends | `GET` | `/api/trends` | `200 OK` | `200 OK` | **PASS** | Returns empty array when database has 0 trends |
| **27** | Vibes: Get Preset Aesthetic Vibes | `GET` | `/api/vibes/presets` | `200 OK` | `200 OK` | **PASS** | Returns 5 curated vibe presets with colors & styles |
| **28** | Venues: Create Venue Missing Address | `POST` | `/api/venues` | `400 Bad Request` | `400 Bad Request` | **PASS** | Validates required venue address |
| **29** | Weather: Current Weather (No API Key) | `GET` | `/api/weather?city=London` | `503 Service Unavailable` | `503 Service Unavailable` | **PASS (BLOCKED)** | `{"success":false,"message":"OPENWEATHER_API_KEY is not configured."}` |
| **30** | AI: Recognize Garment (No AI URL) | `POST` | `/api/wardrobe/recognize` (with valid image) | `503 Service Unavailable` | `503 Service Unavailable` | **PASS (BLOCKED)** | `{"success":false,"message":"AI_SERVICE_URL is not configured."}` |

---

## 3. Detailed Results by Security & Functional Category

### 3.1 Input Validation & Zod Schema Enforcement
- **Email Validation:** RFC 5322 regex strictly enforced on registration and login.
- **Password Strength:** Enforces minimum 8 characters with at least one uppercase letter, one lowercase letter, one number, and one special symbol (`!@#$%^&*`).
- **Array Uniqueness:** Outfits validator successfully rejects payloads where the same wardrobe item ID is repeated (e.g. `["id1", "id1"]`).
- **Numeric Range Clamping:** Pagination parameters `page` (min 1) and `limit` (max 50 or 100) are automatically coerced and bounded.

### 3.2 Authentication & Token Lifecycle
- **Missing Token:** Returns standard HTTP 401 Unauthorized envelope `{ success: false, message: "Authentication is required." }`.
- **Malformed Token:** Tokens without valid base64url header/payload or invalid HMAC signature return HTTP 401 `{ success: false, message: "Invalid or expired access token." }`.
- **Expired Token:** Expired JWT claims immediately trigger 401 errors, blocking access to all protected endpoints.
- **Refresh Token Rotation:** Refresh tokens are hashed using SHA-256 before storage in MongoDB; revoked tokens cannot be re-used.

### 3.3 Error Handling & Centralized Response Formats
- **404 Route Not Found:** Requests to unregistered endpoints return a standardized JSON envelope:
  ```json
  {
    "success": false,
    "message": "Route not found: METHOD /path"
  }
  ```
- **Zod Validation Failure:** Returns structured error details with field paths:
  ```json
  {
    "success": false,
    "message": "Request validation failed.",
    "errors": [
      {
        "field": "clothingItemIds",
        "message": "An outfit must contain at least one clothing item."
      }
    ]
  }
  ```
- **MongoDB Duplicate Key (11000):** Caught by `error.middleware.ts` and mapped to HTTP 409 Conflict:
  ```json
  {
    "success": false,
    "message": "A record with this value already exists."
  }
  ```

---

## 4. Status of External Service Integrations

### 1. FastAPI AI Garment Classifier (`POST {AI_SERVICE_URL}/recognize-clothing`)
- **Status:** **BLOCKED / UNCONFIGURED**
- **Observed Behavior:** When `AI_SERVICE_URL` is omitted, the backend cleanly throws an `AiServiceError` mapped to HTTP 503 Service Unavailable with message `"AI_SERVICE_URL is not configured."`. No fake predictions are returned.
- **Unit/Integration Test Coverage:** Verified in `tests/integration/ai-integration.test.ts` (5 tests passing with mocked upstream responses).

### 2. OpenWeatherMap API (`https://api.openweathermap.org/data/2.5/weather`)
- **Status:** **BLOCKED / UNCONFIGURED**
- **Observed Behavior:** When `OPENWEATHER_API_KEY` is omitted, the weather integration throws a `WeatherClientError` returning HTTP 503 `"OPENWEATHER_API_KEY is not configured."`.
- **Unit/Integration Test Coverage:** Verified in `tests/unit/weather.service.test.ts` (7 tests passing with simulated weather feeds and caching).

