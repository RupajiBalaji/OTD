# 07. AI / ML Integration Report (FastAPI & FashionCLIP)

**Integration Client:** `src/integrations/ai/clothing-recognition.client.ts`  
**Service Layer:** `src/modules/wardrobe/clothing-recognition.service.ts`  
**HTTP Endpoint:** `POST /api/wardrobe/recognize` (`src/modules/wardrobe/wardrobe-image.routes.ts`)

---

## 1. Current Environment Status

| Configuration Key | Value / State | Impact |
| :--- | :--- | :--- |
| `AI_SERVICE_URL` | **Not configured** in `.env` | Live FastAPI / FashionCLIP garment recognition is **BLOCKED**. |
| `AI_SERVICE_TIMEOUT_MS` | `15000` (default) | Configured in `src/config/env.ts`. |

---

## 2. Live Verification Results

| Test Case | Endpoint | Expected | Actual | Status | Details |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Graceful error handling when FastAPI unconfigured | `POST /api/wardrobe/recognize` | 503 | 503 | **PASS** | Uploaded valid JPEG multipart file; backend cleanly returned HTTP `503` (`"AI_SERVICE_URL is not configured."`) without crashing. |
| Live FastAPI / FashionCLIP garment prediction | `POST /api/wardrobe/recognize` | 200 | 503 | **BLOCKED** | External FastAPI ML server is not running / `AI_SERVICE_URL` is unset. |
| Unit & mocked integration tests (`vitest`) | `tests/integration/ai-integration.test.ts` | Pass | Pass | **PASS (MOCKED)** | 5/5 mocked tests pass in Vitest; per audit rules, mocked tests are **not** counted as live FastAPI integration proof. |

---

## 3. FastAPI Contract Summary (Verified from Source)

- **Expected Upstream Route:** `POST ${AI_SERVICE_URL}/recognize-clothing`
- **Node.js Request:** `multipart/form-data` (`image` file field) or JSON (`imageUrl` / `imageBase64`, optional `minimumConfidence` default `0.65`).
- **Expected Upstream Response Fields:** `category`, `color`, `style`, `season`, `confidence`, `rawPredictions`.
- **Next Step to Unblock:** Start the Python FastAPI FashionCLIP service (e.g., on `http://localhost:8000`) and set `AI_SERVICE_URL=http://localhost:8000` in `.env`.
