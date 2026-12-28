# AI Fashion Companion — Backend System Integration Report

## 1. System Integration Architecture

The **AI Fashion Companion (`AI-FASHION-OTD`)** backend is engineered as a unified, decoupled micro-monolith running on Express.js and TypeScript. It coordinates persistent database storage, binary file systems, local business logic pipelines, and external AI/weather services.

```mermaid
graph TB
    subgraph Client Layer
        Web[Web Frontend React/Next]
        Mobile[Mobile iOS/Android]
    end

    subgraph Express Gateway
        Security[Helmet + CORS + Rate Limiter]
        AuthMW[JWT Auth Middleware]
        Validation[Zod Request Validation]
    end

    subgraph Service Layer
        AuthSvc[Auth Service]
        WardrobeSvc[Wardrobe Service]
        OutfitSvc[Outfit Engine]
        IntelSvc[Wardrobe Intelligence]
        AISvc[AI Stylist Engine]
        WeatherSvc[Weather Service]
    end

    subgraph Storage Layer
        Mongo[(MongoDB Atlas)]
        GridFS[(GridFS Image Bucket)]
    end

    subgraph External Services
        FastAPI[FastAPI ML FashionCLIP]
        OpenWeather[OpenWeatherMap API]
    end

    Web & Mobile --> Security
    Security --> AuthMW --> Validation
    Validation --> AuthSvc & WardrobeSvc & OutfitSvc & IntelSvc & AISvc & WeatherSvc
    AuthSvc & OutfitSvc & IntelSvc --> Mongo
    WardrobeSvc --> Mongo & GridFS
    AISvc --> FastAPI
    WeatherSvc --> OpenWeather
```

---

## 2. Component Integration Deep-Dive

### 2.1 Express.js Engine & Request Lifecycle
- **Security Middleware:**
  - `helmet()`: Sets standard HTTP security headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy).
  - `corsMiddleware`: Regulates permitted origins (defaults to `http://localhost:3000` via `FRONTEND_URL`/`CLIENT_URL`).
  - `rateLimit`: Enforces a 100 requests / 15-minute window on `/api/auth` to protect against credential stuffing and brute-force attacks.
- **Request Parsing:**
  - `express.json({ limit: "2mb" })` and `express.urlencoded({ extended: true, limit: "2mb" })` for JSON payloads.
  - `cookieParser()` for secure cookie extraction.
  - `multer.memoryStorage()` for safe in-memory buffering prior to GridFS streaming.
- **Centralized Error Handling:**
  - Handled by `errorMiddleware` in `src/middlewares/error.middleware.ts`.
  - Automatically captures `ZodError` (maps to HTTP 400 with field issues), `SyntaxError` (malformed JSON bodies, HTTP 400), MongoDB Duplicate Key `11000` (maps to HTTP 409 Conflict), payload too large (HTTP 413), and custom `ApiError` instances.
  - Fallback route `notFoundMiddleware` handles unmapped URLs with standard HTTP 404.

### 2.2 Database & MongoDB GridFS Integration
- **Connection Management (`src/config/database.ts`):**
  - Manages Mongoose connection state with `isConnecting` lock to prevent duplicate concurrent connection handshakes.
  - Graceful shutdown handles `SIGINT` and `SIGTERM`, unhooking connections and timing out force shutdowns after 10,000 ms.
- **GridFS Binary Storage (`src/config/gridfs.ts` & `src/integrations/storage/gridfs.service.ts`):**
  - Uses dedicated bucket `wardrobeImages`.
  - Images are validated for MIME type (`image/jpeg`, `image/png`, `image/webp`), file extension, and 5 MB size limits.
  - Streaming writes pipe buffers into `GridFSBucketWriteStream`.
  - Streaming reads pipe `GridFSBucketReadStream` directly to Express response headers with error event listeners to prevent server crashes on missing files.
  - Deletion cascades: deleting a garment or avatar triggers automated `removeImage(fileId)`, keeping GridFS storage clean without orphaned chunks.

### 2.3 Authentication & Session Security Integration
- **Password Security:**
  - Uses **Argon2id** (`argon2.hash()` and `argon2.verify()`), the gold standard for password memory-hardness and protection against GPU/ASIC cracking.
- **Token Lifecycle:**
  - **Access Token:** Short-lived (15 minutes), signed with `JWT_ACCESS_SECRET` via `HS256`, containing claims `sub` (userId), `email`, and `type: "access"`.
  - **Refresh Token:** Cryptographically generated via `crypto.randomBytes(40)`, hashed with SHA-256 before persisting in MongoDB `refreshtokens`. The raw token is delivered to the client only once.
  - **Token Rotation:** Every refresh invocation revokes the consumed token (`revokedAt = new Date()`) and issues a brand-new token pair.
  - **Automatic Expiration:** MongoDB TTL index `{ expiresAt: 1 }, { expireAfterSeconds: 0 }` automatically purges expired tokens from storage.

### 2.4 Weather Service Integration
- **Integration Engine (`src/integrations/weather/weather.client.ts`):**
  - Queries OpenWeatherMap REST API using native `fetch` with configurable timeouts.
  - Normalizes weather data into standardized Celsius units, humidity percentages, wind speeds, and precipitation flags.
- **Caching Layer (`src/modules/weather/weather.service.ts`):**
  - Caches queries for 30 minutes in the `weathersnapshots` collection. Subsequent queries for the same city within 30 minutes are resolved instantly from MongoDB without external HTTP overhead.
- **Clothing Advice Algorithm:**
  - Translates temperatures into 4 layering categories:
    - `< 5°C`: Heavy layering (thermal base + warm mid-layer + heavy coat).
    - `5°C – 14°C`: Moderate layering (shirt + sweater or light jacket).
    - `15°C – 24°C`: Light comfortable layer (cotton, linen, light shirts).
    - `> 24°C`: Minimal breathable clothing (linen, lightweight cotton, shorts/dresses).
  - Dynamic precipitation tips advise rainwear, umbrellas, and water-resistant footwear when rain is detected.

### 2.5 AI Stylist & Memory Integration
- **Memory Extraction (`src/modules/ai/ai-memory.service.ts`):**
  - Scans user chat messages for style markers (e.g. "minimalist", "streetwear") and color mentions.
  - Automatically updates `UserPreference.preferredStyles` and `UserPreference.preferredColors`.
- **Heuristic Styling Engine:**
  - When external AI models are offline, the backend executes an internal fashion rule engine matching garment categories, color coordination palettes, and occasion tags.

---

## 3. Build & Quality Verification Status

- **Static Type Safety:** `npm run typecheck` passes with **0 TypeScript errors**.
- **Production Build:** `npm run build` compiles clean ES2022 JavaScript into `dist/` using `tsconfig.build.json`.
- **Test Automation:** Vitest executes 25 test suites containing 210 individual tests with **100% pass rate** in ~3 seconds.

