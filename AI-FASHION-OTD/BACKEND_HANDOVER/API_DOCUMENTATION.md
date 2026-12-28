# AI Fashion Companion — Complete API Documentation

## 1. Project Overview & System Architecture

The **AI Fashion Companion (`AI-FASHION-OTD`)** backend is a modular RESTful API built on **Node.js, Express.js, TypeScript, and MongoDB (Mongoose & GridFS)**. It provides end-to-end capabilities for personal wardrobe management, automated garment recognition, intelligent outfit assembly, closet gap detection, community styling feeds, and weather-adaptive recommendations.

```mermaid
flowchart TD
    Client[Web & Mobile Clients] -->|HTTPS / REST| App[Express.js Application]
    App --> Security[Helmet, CORS, Rate Limiters]
    Security --> Auth[JWT Authentication & RBAC Middleware]
    Auth --> Validators[Zod Request Validators]
    Validators --> Controllers[Domain Module Controllers]
    Controllers --> Services[Business Logic Services]
    Services --> DB[(MongoDB Mongoose Models)]
    Services --> GridFS[(MongoDB GridFS Image Storage)]
    Services --> ExternalAI[FastAPI AI Garment Classifier]
    Services --> WeatherAPI[OpenWeatherMap API]
```

### Key Technical Specifications
- **Runtime:** Node.js (ES2022 / CommonJS module system)
- **Framework:** Express.js v5.x
- **Type System:** TypeScript v7.x (Strict mode enabled)
- **Database:** MongoDB Atlas (Mongoose ODM)
- **File Storage:** MongoDB GridFS (`wardrobeImages` bucket, max 5 MB, JPEG/PNG/WebP)
- **Password Security:** Argon2id hashing algorithm
- **Session Model:** Dual-token JWT (15-minute access token + 7-day SHA-256 hashed refresh token with database rotation)
- **Validation Engine:** Zod v4.x (schema-validated headers, queries, params, and bodies)

---

## 2. API Base URL & Universal Response Envelope

### Base URLs
- **Local Development:** `http://localhost:5000`
- **Production API:** `https://api.yourdomain.com`

### Universal Response Structure

#### Success Response
```json
{
  "success": true,
  "message": "Optional descriptive status message",
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

#### Validation Error Response (HTTP 400)
```json
{
  "success": false,
  "message": "Request validation failed.",
  "errors": [
    {
      "field": "category",
      "message": "Invalid clothing category option."
    }
  ]
}
```

#### Authentication Error Response (HTTP 401)
```json
{
  "success": false,
  "message": "Authentication is required."
}
```

#### Route Not Found Response (HTTP 404)
```json
{
  "success": false,
  "message": "Route not found: GET /api/v1/invalid-route"
}
```

---

## 3. Module Endpoint Specifications

---

### 3.1 Health Check

#### `GET /health`
- **Auth Required:** No
- **Description:** Server status and heartbeat probe.
- **Success Response (HTTP 200):**
  ```json
  {
    "success": true,
    "message": "AI Fashion Companion API is running."
  }
  ```

---

### 3.2 Authentication (`/api/auth`)

#### `POST /api/auth/register`
- **Auth Required:** No
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "name": "Sarah Jenkins",
    "email": "sarah.jenkins@example.com",
    "password": "SecurePassword123!"
  }
  ```
- **Validation Rules:**
  - `name`: 2 to 100 characters.
  - `email`: Valid RFC 5322 email string.
  - `password`: Minimum 8 characters with at least one uppercase letter, one lowercase letter, one number, and one symbol (`!@#$%^&*`).
- **Success Response (HTTP 201):**
  ```json
  {
    "success": true,
    "message": "User registered successfully.",
    "data": {
      "user": {
        "id": "6731234567890abcdef12345",
        "name": "Sarah Jenkins",
        "email": "sarah.jenkins@example.com",
        "role": "user"
      },
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "4a10d9be6f94b2d20932932..."
    }
  }
  ```
- **Error Responses:**
  - `400`: Validation failure.
  - `409`: Email address already registered.

#### `POST /api/auth/login`
- **Auth Required:** No
- **Request Body:**
  ```json
  {
    "email": "sarah.jenkins@example.com",
    "password": "SecurePassword123!"
  }
  ```
- **Success Response (HTTP 200):** Same structure as registration. Returns fresh access token and rotated refresh token.
- **Error Responses:**
  - `401`: Invalid email or password.

#### `POST /api/auth/refresh`
- **Auth Required:** No
- **Request Body:**
  ```json
  {
    "refreshToken": "4a10d9be6f94b2d20932932..."
  }
  ```
- **Success Response (HTTP 200):**
  ```json
  {
    "success": true,
    "message": "Tokens refreshed successfully.",
    "data": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "8b20e1cd5a31f1c109439..."
    }
  }
  ```

#### `GET /api/auth/me`
- **Auth Required:** Yes (`Bearer <accessToken>`)
- **Success Response (HTTP 200):**
  ```json
  {
    "success": true,
    "data": {
      "id": "6731234567890abcdef12345",
      "name": "Sarah Jenkins",
      "email": "sarah.jenkins@example.com",
      "role": "user"
    }
  }
  ```

#### `POST /api/auth/logout`
- **Auth Required:** Yes (`Bearer <accessToken>`)
- **Request Body:** `{ "refreshToken": "..." }`
- **Success Response (HTTP 200):** Revokes token in MongoDB.

---

### 3.3 User Profile (`/api/profile`)

#### `GET /api/profile`
- **Auth Required:** Yes
- **Success Response (HTTP 200):**
  ```json
  {
    "success": true,
    "data": {
      "userId": "6731234567890abcdef12345",
      "displayName": "Sarah J",
      "bio": "Minimalist style enthusiast",
      "preferredStyles": ["minimalist", "casual"],
      "preferredColors": ["navy", "white", "black"],
      "preferredSeasons": ["all-season"],
      "budgetRange": { "min": 500, "max": 8000, "currency": "INR" },
      "isPublic": true
    }
  }
  ```

#### `PATCH /api/profile`
- **Auth Required:** Yes
- **Request Body:** Any subset of `displayName`, `bio`, `preferredStyles`, `preferredColors`, `preferredSeasons`, `budgetRange`, `isPublic`.

---

### 3.4 Wardrobe & Image Management (`/api/wardrobe`)

#### `POST /api/wardrobe`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "name": "Navy Tailored Chinos",
    "category": "bottoms",
    "color": "navy",
    "secondaryColor": "black",
    "style": "smart-casual",
    "season": ["spring", "summer", "autumn"],
    "material": "cotton",
    "pattern": "solid"
  }
  ```
- **Category Options:** `"tops"`, `"bottoms"`, `"shoes"`, `"outerwear"`, `"accessories"`, `"dresses"`, `"other"`.
- **Success Response (HTTP 201):** Returns created wardrobe document.

#### `GET /api/wardrobe`
- **Auth Required:** Yes
- **Query Parameters:** `category`, `style`, `color`, `season`, `isFavorite`, `page` (default 1), `limit` (default 20, max 100).
- **Success Response (HTTP 200):** Returns array of garments and pagination metadata.

#### `GET /api/wardrobe/:id`
- **Auth Required:** Yes
- **Success Response (HTTP 200):** Returns single wardrobe item. Ownership enforced.

#### `PATCH /api/wardrobe/:id`
- **Auth Required:** Yes
- **Request Body:** Garment fields to update (`name`, `category`, `color`, `style`, `season`, `isFavorite`, etc.).

#### `DELETE /api/wardrobe/:id`
- **Auth Required:** Yes
- **Success Response (HTTP 200):** Deletes item document and cascades deletion of attached GridFS photo.

#### `POST /api/wardrobe/:id/image`
- **Auth Required:** Yes
- **Content-Type:** `multipart/form-data`
- **Form Field:** `image` (JPEG, PNG, WebP, max 5 MB).
- **Success Response (HTTP 200):**
  ```json
  {
    "success": true,
    "message": "Wardrobe image uploaded successfully.",
    "data": {
      "itemId": "6731234567890abcdef54321",
      "image": {
        "fileId": "6731234567890abcdef99999",
        "filename": "navy-chinos.jpg",
        "contentType": "image/jpeg",
        "size": 1245000
      }
    }
  }
  ```

#### `GET /api/wardrobe/images/:fileId`
- **Auth Required:** No (Public direct streaming from GridFS bucket).
- **Success Response (HTTP 200):** Streams binary image bytes with `Content-Type: image/jpeg`.

#### `POST /api/wardrobe/recognize` (FastAPI AI Integration)
- **Auth Required:** Yes
- **Content-Type:** `multipart/form-data` (file in field `image`) OR `application/json` (`{ "imageUrl": "...", "minimumConfidence": 0.65 }`).
- **Success Response (HTTP 200):**
  ```json
  {
    "success": true,
    "message": "Garment recognized successfully.",
    "data": {
      "predictions": [
        {
          "category": "bottoms",
          "color": "navy",
          "material": "cotton",
          "style": ["smart-casual"],
          "confidence": 0.94
        }
      ],
      "modelVersion": "fashionclip-classifier-v1",
      "requiresUserConfirmation": true
    }
  }
  ```
- **Error Response (HTTP 503):** If `AI_SERVICE_URL` is omitted in environment:
  ```json
  {
    "success": false,
    "message": "AI_SERVICE_URL is not configured."
  }
  ```

#### `DELETE /api/wardrobe/:id/image`
- **Auth Required:** Yes
- **Success Response (HTTP 200):** Removes photo from GridFS and unsets `imageFileId`.

---

### 3.5 Outfits & Generation (`/api/outfits`)

#### `POST /api/outfits`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "name": "Classic Smart Casual",
    "clothingItemIds": ["6731234567890abcdef54321", "6731234567890abcdef54322"],
    "occasion": "casual",
    "style": "smart-casual",
    "season": "all-season",
    "description": "Oxford shirt with navy chinos"
  }
  ```
- **Success Response (HTTP 201):** Validates all item IDs exist and belong to the authenticated user.

#### `GET /api/outfits`
- **Auth Required:** Yes
- **Query Parameters:** `page`, `limit`, `occasion`, `status`.

#### `POST /api/outfits/history`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "outfitId": "6731234567890abcdef77777",
    "occasion": "work",
    "notes": "Office presentation",
    "feedback": "great"
  }
  ```
- **Success Response (HTTP 201):** Logs wear history and increments garment wear metrics.

#### `POST /api/outfits/generate`
- **Auth Required:** Yes
- **Request Body:** `{ "occasion": "casual", "style": "smart-casual", "includeWeather": true }`
- **Success Response (HTTP 200):** Synthesizes compatible outfit sets using closet items, weather temperature, and avoiding recently worn combinations.

---

### 3.6 AI Stylist & Memory (`/api/ai`)

#### `POST /api/ai/conversations`
- **Auth Required:** Yes
- **Request Body:** `{ "title": "Summer Vacation Packing" }`

#### `POST /api/ai/chat`
- **Auth Required:** Yes
- **Request Body:**
  ```json
  {
    "conversationId": "6731234567890abcdef88888",
    "content": "Can I wear white sneakers with a navy blazer?"
  }
  ```
- **Response (HTTP 200):**
  ```json
  {
    "success": true,
    "data": {
      "conversationId": "6731234567890abcdef88888",
      "message": {
        "role": "assistant",
        "content": "Yes! Pairing clean, minimalist white leather sneakers with a tailored navy blazer and slim chinos is a cornerstone smart-casual aesthetic."
      }
    }
  }
  ```

#### `POST /api/ai/pipeline`
- **Auth Required:** Yes
- **Request Body:** `{ "occasion": "dinner", "city": "London", "preferredStyle": "minimalist" }`

---

### 3.7 Avatar (`/api/avatar`)
- `GET /api/avatar`: Returns user avatar.
- `POST /api/avatar`: Upserts avatar dimensions (`skinTone`, `bodyShape`, `heightCm`, `weightKg`).
- `POST /api/avatar/image`: Uploads avatar image file directly to GridFS and syncs `Profile.avatarFileId`.
- `DELETE /api/avatar`: Deletes avatar and removes associated GridFS image.

---

### 3.8 User Preferences (`/api/preferences`)
- `GET /api/preferences`: Returns user styling preferences.
- `PATCH /api/preferences`: Updates preferred/avoided styles, colors, budget, and recommendation settings.
- `POST /api/preferences/reset`: Resets preferences to factory defaults.

---

### 3.9 Wardrobe Intelligence (`/api/wardrobe-intelligence`)
- `GET /api/wardrobe-intelligence/analytics`: Returns category percentages, most worn, and neglected pieces.
- `POST /api/wardrobe-intelligence/gaps/analyze`: Analyzes closet inventory and generates missing staple recommendations.
- `GET /api/wardrobe-intelligence/gaps`: Lists active closet gaps by priority (`"high"`, `"medium"`, `"low"`).
- `POST /api/wardrobe-intelligence/usage`: Logs individual garment usage for cost-per-wear tracking.

---

### 3.10 Weather (`/api/weather`)
- `GET /api/weather?city=London`: Returns cached or live weather with dynamic clothing layering guidance.
- `GET /api/weather/coordinates?latitude=51.5074&longitude=-0.1278`: Returns coordinate-based weather.
- *Note:* Requires `OPENWEATHER_API_KEY`. When omitted, returns HTTP 503 Service Unavailable.

---

### 3.11 Social & Community Sharing (`/api/social`)
- `GET /api/social` (or `/api/social/feed`): Returns public community outfit feed with likes and comments.
- `POST /api/social` (or `/api/social/share`): Publishes an outfit to the community feed.
- `GET /api/social/:id`: Retrieves full outfit post details.
- `POST /api/social/:id/like`: Toggles like status (one like per user).
- `POST /api/social/:id/comments`: Adds a comment to a shared post.

---

### 3.12 Groups & Collaborative Events (`/api/groups`)
- `POST /api/groups`: Creates a collaborative group event.
- `GET /api/groups`: Lists user's group events.
- `POST /api/groups/:id/rsvp`: Updates RSVP (`"attending"`, `"not-attending"`, `"maybe"`).
- `POST /api/groups/polls`: Creates an outfit poll with multiple voting options.
- `POST /api/groups/polls/:id/vote`: Casts vote on poll option.

---

### 3.13 Shopping Recommendations (`/api/shopping`)
- `POST /api/shopping/generate-from-gaps`: Converts detected wardrobe gaps into recommended shopping items.
- `GET /api/shopping`: Lists shopping recommendations with price and category filtering.
- `PATCH /api/shopping/:id`: Updates recommendation status (`"saved"`, `"purchased"`, `"dismissed"`).

---

### 3.14 Trends, Venues, Vibes & Virtual Try-On
- `GET /api/trends`: Lists trending fashion aesthetics and popularity scores.
- `POST /api/trends/interact`: Records user interaction (`"like"`, `"save"`), boosting popularity.
- `GET /api/venues`: Lists registered venues with dress code guidelines.
- `GET /api/venues/:id/intelligence`: Generates dress code advice based on venue type and occasion.
- `GET /api/vibes/presets`: Returns curated aesthetic vibe presets.
- `POST /api/vibes`: Sets user's active aesthetic vibe.
- `POST /api/virtual-try-on`: Submits virtual try-on session. Returns explicit offline fallback when external try-on AI is not configured.

