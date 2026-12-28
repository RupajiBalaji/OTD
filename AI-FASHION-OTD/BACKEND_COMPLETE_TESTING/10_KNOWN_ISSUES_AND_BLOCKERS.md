# 10. Known Issues, Defects & External Blockers

Per audit rules, **no source code was modified** during this QA audit. All identified issues and external blockers are documented below with proposed fixes.

---

## 1. Code / Route Findings (Non-Blocking or Workaround Available)

### Issue #1: `GET /api/wardrobe/images/:fileId` Intercepted by `wardrobeRoutes` `authMiddleware`
- **Location:** `src/app.ts` (lines 73–74) and `src/modules/wardrobe/wardrobe-image.routes.ts` (lines 16–22).
- **Observed Behavior:** `wardrobe-image.routes.ts` declares `GET /images/:fileId` *before* `router.use(authMiddleware)` with the comment `// Stream image from GridFS - public or authenticated read`. However, in `src/app.ts`, `app.use("/api/wardrobe", wardrobeRoutes)` is mounted *before* `app.use("/api/wardrobe", wardrobeImageRoutes)`, and `wardrobeRoutes` applies `router.use(authMiddleware)` to all `/api/wardrobe/*` paths. As a result, unauthenticated `GET /api/wardrobe/images/:fileId` requests receive **HTTP 401**, while authenticated requests receive **HTTP 200**.
- **Proposed Fix:** Mount `wardrobeImageRoutes` *before* `wardrobeRoutes` in `src/app.ts` (lines 73–74), or mount `GET /api/wardrobe/images/:fileId` as a public route before `wardrobeRoutes`.

### Issue #2: Mongoose Deprecation Warning on `new: true` Option
- **Observed Behavior:** During E2E tests, Mongoose v9 logged:  
  `Warning: mongoose: the 'new' option for 'findOneAndUpdate()' and 'findOneAndReplace()' is deprecated. Use 'returnDocument: "after"' instead.`
- **Impact:** Functional behavior is unaffected (all updates return the updated document), but logs emit warnings.
- **Proposed Fix:** Replace `{ new: true }` with `{ returnDocument: 'after' }` in service `findOneAndUpdate` calls.

---

## 2. External Service Blockers

| Blocker | Missing Config / Service | Affected Endpoint(s) | Observed Behavior |
| :--- | :--- | :--- | :--- |
| **FastAPI / FashionCLIP Server Offline** | `AI_SERVICE_URL` not configured in `.env` | `POST /api/wardrobe/recognize` | Returns HTTP `503` (`"AI_SERVICE_URL is not configured."`). Marked **BLOCKED**. |
| **OpenWeatherMap API Key Missing** | `OPENWEATHER_API_KEY` not configured in `.env` | `GET /api/weather` | Returns HTTP `503` when no cached snapshot exists. Marked **BLOCKED** for live external fetch. |
