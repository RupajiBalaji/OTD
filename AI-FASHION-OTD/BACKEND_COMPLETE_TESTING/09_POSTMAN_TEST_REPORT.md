# 09. Postman Collection & Environment Report

**Generated Artifacts:**
- `BACKEND_COMPLETE_TESTING/AI_FASHION_COMPANION_POSTMAN_COLLECTION.json`
- `BACKEND_COMPLETE_TESTING/AI_FASHION_COMPANION_POSTMAN_ENVIRONMENT.json`

---

## 1. Environment Variables Configured

| Variable | Purpose | Initial Value |
| :--- | :--- | :--- |
| `baseUrl` | Local/deployed API root | `http://localhost:5000` |
| `accessToken` | Bearer JWT token (secret) | `""` (populated by Login/Register) |
| `userId` | Active authenticated user ObjectId | `""` |
| `wardrobeItemId` | Target wardrobe item ObjectId | `""` |
| `outfitId` | Target outfit ObjectId | `""` |
| `conversationId` | Target AI conversation ObjectId | `""` |
| `eventId` | Target event ObjectId | `""` |
| `fileId` | GridFS image file ObjectId | `""` |

*(No real credentials, passwords, or live tokens are stored in the exported JSON files.)*

---

## 2. Postman Execution Notes

- All 18 API modules + `/health` are organized into folders matching the backend route structure.
- **Important Route Note for GridFS Image Retrieval:** `GET {{baseUrl}}/api/wardrobe/images/{{fileId}}` currently requires the `Authorization: Bearer {{accessToken}}` header due to `wardrobeRoutes` middleware ordering in `src/app.ts` (see `10_KNOWN_ISSUES_AND_BLOCKERS.md`).
- **Blocked Endpoints in Postman without External Keys:**
  - `POST {{baseUrl}}/api/wardrobe/recognize` requires `AI_SERVICE_URL` (FastAPI).
  - `GET {{baseUrl}}/api/weather` requires `OPENWEATHER_API_KEY` for live upstream weather data.
