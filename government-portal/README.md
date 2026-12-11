# CivicPulse — Government Officer & Authority Portal (Member 4)

This module implements **Member 4's** Government Officer Portal, Senior Authority Dashboard, Resolution Evidence Verification, Overdue SLA Monitoring, **CivicPulse Recurrence Intelligence**, Analytics & Reports, and Notifications.

## Tech Stack
- React 18 + TypeScript + Vite
- Tailwind CSS v4
- React Router DOM
- Lucide React Icons
- Recharts
- Leaflet & OpenStreetMap (`react-leaflet`)
- Axios REST Service Layer
- Vitest + React Testing Library

## Environment Configuration
Copy `.env.example` to `.env` and point `VITE_API_BASE_URL` to Member 3's backend:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_ENABLE_DEMO_FALLBACK=true
```

When the central backend API is unavailable locally, the portal automatically switches to clearly labelled **Simulated Demonstration Mode** using realistic Mysuru, Karnataka civic records (including the `CIV-1001` / `CIV-1025` linked under `ISS-2026-001` recurrence demonstration).

## Commands
```bash
npm install
npm run dev      # Start local dev server
npm test         # Run automated test suite (14+ test cases)
npm run build    # Typecheck and create production bundle
```
