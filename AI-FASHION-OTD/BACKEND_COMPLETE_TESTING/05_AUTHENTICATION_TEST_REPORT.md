# 05. Authentication Test Report

**Test Database:** `ai_fashion_companion_test` (isolated)  
**Test Accounts:** Ephemeral QA accounts (`qa_user_a_<timestamp>@test.local`, `qa_user_b_<timestamp>@test.local`)  
**Secrets Policy:** No real passwords, JWT secrets, or raw refresh tokens are printed in this report.

---

## Executed Authentication Flow Verification

| Step | Test Case | Method & Endpoint | Expected | Actual | Status | Verification Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Register User A | `POST /api/auth/register` | 201 | 201 | **PASS** | Returned `user.id` and `accessToken`; set `httpOnly` refresh cookie; verified user record persisted in `users` collection. |
| 2 | Reject Duplicate Registration | `POST /api/auth/register` | 409 | 409 | **PASS** | Rejected duplicate email with conflict error. |
| 3 | Reject Invalid Registration Data | `POST /api/auth/register` | 400 | 400 | **PASS** | Zod validation rejected malformed email and short password. |
| 4 | Reject Invalid Login Credentials | `POST /api/auth/login` | 401 | 401 | **PASS** | Argon2 password verification rejected wrong password. |
| 5 | Login User A & Capture Refresh Cookie | `POST /api/auth/login` | 200 | 200 | **PASS** | Issued new `accessToken` and `httpOnly` `refreshToken` cookie. |
| 6 | Refresh Access Token & Rotation | `POST /api/auth/refresh` | 200 | 200 | **PASS** | Issued rotated `accessToken` and a **new** `refreshToken` cookie (`newCookie !== loginCookie`). |
| 7 | Reject Reused Old Refresh Token | `POST /api/auth/refresh` | 401 | 401 | **PASS** | Old rotated refresh token was rejected on reuse attempt. |
| 8 | Logout User A | `POST /api/auth/logout` | 200 | 200 | **PASS** | Revoked active refresh token in `refreshtokens` collection and cleared cookie. |
| 9 | Reject Revoked Refresh Token Post-Logout | `POST /api/auth/refresh` | 401 | 401 | **PASS** | Attempting to refresh with the logged-out token returned 401. |
| 10 | Protected Route Rejects Missing Token | `GET /api/profile` | 401 | 401 | **PASS** | `authMiddleware` blocked unauthenticated request. |
| 11 | Protected Route Rejects Invalid Token | `GET /api/profile` | 401 | 401 | **PASS** | `authMiddleware` rejected malformed JWT. |
| 12 | Protected Route Rejects Expired Token | `GET /api/profile` | 401 | 401 | **PASS** | `authMiddleware` rejected JWT signed with `expiresIn: -10s`. |

**Summary:** **12/12 Authentication tests PASSED.**
