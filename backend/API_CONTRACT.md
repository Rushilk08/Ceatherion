# CivicAI Backend API Contract (Member 3)

Base URL: `http://localhost:5000/api`
Auth Header: `Authorization: Bearer <jwt_token>`

## 1. Setup & Supabase Database
```bash
cd backend
cp .env.example .env
# In Supabase: Project Settings -> Database -> Connection string (URI, Session pooler port 5432)
# Paste into DATABASE_URL in .env
npm run db:init
npm run dev
```

Seeded demo accounts (`npm run db:init`):
- **Admin:** `admin@civicai.local` / `CivicAI@2026`
- **Officer (Roads):** `officer.roads@civicai.local` / `CivicAI@2026`
- **Citizen:** `citizen@civicai.local` / `CivicAI@2026`

## 2. Authentication (`/api/auth`)
- `POST /api/auth/register` — `{ fullName, email, password, phone?, role?: "citizen"|"officer", preferredLanguage?: "en"|"kn", departmentCode? }`
- `POST /api/auth/login` — `{ email, password }` -> `{ token, user }`
- `GET /api/auth/me` — Auth required -> `{ user }`
- `GET /api/auth/departments` — Public -> `{ departments }`
- `GET /api/auth/officers?departmentId=` — Officer/Admin -> `{ officers }`

## 3. Citizen App Endpoints (`/api/complaints`) — Member 1
- `POST /api/complaints` (Auth required, `multipart/form-data`)
  - Fields: `image` (file, required), `latitude` (required), `longitude` (required), `description?`, `title?`, `captureSource?: "camera"|"upload"`, `language?: "en"|"kn"`, `gpsAccuracyMeters?`, `capturedAt?`, `address?`, `confirm?: "true"|"false"`
  - Response `201`: `{ complaint, incident, department, duplicate, ai }`
- `GET /api/complaints/my` (Auth required) -> `{ complaints }`
- `GET /api/complaints/:idOrCode` (Auth required, e.g. `CIV-001`) -> `{ complaint, history }`
- `PATCH /api/complaints/:idOrCode/confirm` (Auth required) -> `{ complaint }`

## 4. Government Portal Endpoints (`/api/incidents`, `/api/analytics`) — Member 4
- `GET /api/incidents?departmentId=&status=&priority=&overdueOnly=true&assignedToMe=true` (Officer/Admin) -> `{ incidents }`
- `GET /api/incidents/:idOrCode` (Auth required, e.g. `INC-001`) -> `{ incident, complaints, history }`
- `PATCH /api/incidents/:idOrCode/assign` (Officer/Admin) — `{ officerId, departmentId? }` -> `{ incident }`
- `PATCH /api/incidents/:idOrCode/status` (Officer/Admin, `multipart/form-data` or JSON)
  - Fields: `status` (`open|under_review|assigned|in_progress|resolved|rejected|escalated`), `resolutionNotes?`, `resolutionImage?` (file)
  - Response: `{ incident }`
- `GET /api/analytics/dashboard` (Officer/Admin) -> `{ summary, departments, categories, overdueIncidents }`

## 5. Notifications (`/api/notifications`)
- `GET /api/notifications?unreadOnly=true` (Auth required) -> `{ notifications }`
- `PATCH /api/notifications/:id/read` (Auth required) -> `{ notification }`
- `PATCH /api/notifications/read-all` (Auth required) -> `{ success: true }`

## 6. Member 2 AI Service Contract (`AI_SERVICE_URL/api/analyze`)
Backend sends `multipart/form-data` (`image`, `latitude`, `longitude`, `description`, `language`, `capture_source`) to Member 2's FastAPI service and expects JSON:
```json
{
  "category": "pothole",
  "description": "Deep pothole near road junction",
  "priority": "high",
  "confidence": 0.92,
  "sha256": "64-char-hex",
  "phash": "16-char-hex",
  "metadata": {},
  "authenticity_flags": []
}
```
If Member 2's AI service is offline, the backend automatically falls back to local SHA-256 hashing and keyword-based routing so Member 1 & Member 4 can keep developing.
