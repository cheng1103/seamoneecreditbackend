## SeaMoneeCredit API

Express + MongoDB backend that powers the marketing site (`/frontend`) and admin panel (`/admin`). It exposes public content/lead endpoints while protecting admin CRUD with JWT cookies.

---

### Requirements

- Node.js 18.18+ (recommend 20 LTS)
- npm 9+
- MongoDB 6+ (Atlas or self-hosted)

---

### Environment variables

Create `backend/.env` (or use Railway/Vercel secrets). Required keys:

| Key | Description |
| --- | --- |
| `MONGODB_URI` | Mongo connection string |
| `JWT_SECRET` | Secret for admin auth tokens |

Recommended/optional keys:

| Key | Description |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `FRONTEND_URL` | Allowed origin for the marketing site |
| `ADMIN_URL` | Allowed origin for the admin panel |
| `ENCRYPTION_KEY` | 32-byte hex for AES‑256 (encrypts phone/email/ic/address) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | SMTP creds for email notifications |
| `NOTIFICATION_EMAILS` | Comma-separated fallback admin emails if site settings lack one |
| `ENABLE_WHATSAPP_NOTIFICATIONS` | Set to `true` to auto-send WhatsApp acknowledgements |
| `WHATSAPP_API_URL`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_BUSINESS_NUMBER` | WhatsApp Business API credentials |
| `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET` | WhatsApp webhook verification token + app secret (required in production) |
| `REDIS_URL` | Optional Redis connection string (enables BullMQ-backed notification queue) |

---

### Install & run

```bash
cd backend
npm install
npm run dev        # nodemon
# or
npm start          # production mode
```

Seed demo data (admin user, sample content):

```bash
npm run seed
```

---

### Project layout

- `src/models/*` – Mongoose models (applications, products, blogs, site settings, etc.)
- `src/routes/public/*` – Public API (`/api/products`, `/api/blogs`, `/api/applications`, `/api/contact`, analytics tracker)
- `src/routes/admin/*` – Authenticated admin API (`/api/admin/...`)
- `src/services/*` – Shared services (analytics, WhatsApp, email notifications, queue)
- `src/middleware/*` – Auth, validation, sanitization, rate limiting

---

### Notifications

- Submitting `/api/applications` or `/api/contact` enqueues `application.submitted` / `contact.submitted` jobs.
- When `REDIS_URL` is defined the queue uses BullMQ + Redis (resilient across restarts); otherwise it falls back to an in-memory queue for development.
- The notification service emails admins + applicants when SMTP variables exist.
- Optional WhatsApp auto-acknowledgements use `ENABLE_WHATSAPP_NOTIFICATIONS=true`.
- Run `npm run backfill:hashes` once after deploying the encryption/hash changes so historical applications populate `phoneHash`/`emailHash` for deduplication.
- Manually retrigger notifications via CLI:

```bash
npm run notify -- application <applicationId>
npm run notify -- contact <contactId>
```

---

### Lead deduplication

- Applications persist `phoneHash` / `emailHash` / `nameHash` fingerprints (normalized inputs hashed via SHA-256) so the admin dashboard can safely collapse duplicate submissions.
- `/api/admin/applications` groups records by `phone → email → name → _id`; pass `?dedupe=false` to fetch every submission without grouping.
- Run `npm run backfill:hashes` once per environment after deployment to ensure legacy rows populate all three hashes.

---

### Key admin endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/admin/auth/login` | Admin login (sets HTTP-only cookie) |
| `GET` | `/api/admin/applications` | Paginated application list |
| `PATCH` | `/api/admin/applications/:id` | Update status/notes |
| `POST` | `/api/admin/contacts` | Create (used by inbox) |
| `GET` | `/api/admin/analytics/*` | Overview/visitors/conversions |
| `GET/PUT` | `/api/admin/settings` | Site-wide settings |
| `POST` | `/api/admin/whatsapp/*` | Manual WhatsApp notifications |

All admin routes require authentication (`Authorization` cookie). See `src/routes/index.js` for the full router map.

---

### Public endpoints

- `GET /api/products`, `GET /api/products/:slug`
- `GET /api/blogs`, `GET /api/blogs/:slug`
- `GET /api/faqs`, `GET /api/testimonials`
- `POST /api/applications` (validated multi-step loan form)
- `POST /api/contact`
- `POST /api/analytics/track` (page view ingestion)

Responses follow `{ success, data?, message? }`. The frontend consumes them via `NEXT_PUBLIC_API_URL`.

---

### Security & middleware

- Helmet CSP allows only configured origins (`FRONTEND_URL` / `ADMIN_URL`).
- `sanitizeBody` strips Mongo operators from payloads.
- `rateLimit` applies per-IP limits on `/api`.
- Sensitive application fields (IC, phone, email, address) are AES encrypted when `ENCRYPTION_KEY` is set.
- Admin routes set `SameSite=Strict` cookies and require the `X-CSRF-Token` header (matching the `smc_admin_csrf` cookie) on non-GET requests. Login issues both the auth cookie and CSRF token automatically.

---

### Tests / QA

```bash
npm test
```

Runs lightweight Node test suites for encryption helpers and the in-memory notification queue. Extend `backend/tests/` with additional coverage as the API surface grows.

---

### Deployment tips

1. Deploy MongoDB (Atlas/Replica).
2. Provision hosting (Railway/Render/EC2) and set env vars.
3. Configure reverse proxy to pass real IPs so rate limiting works (`app.set('trust proxy', 1)`).
4. Ensure admin + frontend origins are whitelisted via env.
5. Add monitoring for `/api/analytics/*` ingestion to keep dashboards populated.
