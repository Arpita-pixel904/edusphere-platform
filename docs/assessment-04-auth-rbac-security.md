# Assessment 04: Authentication, RBAC & Security Controls

## Delivered Capabilities
- **Cryptographic Password Hashing & Stateless JWTs (`backend/src/security/authService.js`)**:
  - Salted `crypto.scryptSync` password hashing with timing-safe verification (`crypto.timingSafeEqual`).
  - HS256 signed JWT issuance and expiration verification.
- **Role-Based Access Control (`backend/src/middleware/authMiddleware.js`)**:
  - Enforces `requireAuth` and `requireRole("admin" | "instructor" | "learner")` guards across protected administrative routes.
- **HTTP Security Hardening & Rate Limiting (`backend/src/middleware/securityMiddleware.js`)**:
  - Sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.
  - Sliding-window IP rate limiter returning HTTP 429 on abuse bursts.