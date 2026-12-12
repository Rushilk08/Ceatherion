# CivicAI — AI-Powered Public Grievance & Governance Platform

CivicAI is a four-module digital governance platform connecting citizens, AI verification, a central REST/Supabase backend, and a municipal officer portal.

---

## Architecture & Ports

| Module | Owner | Stack | Port |
| --- | --- | --- | --- |
| `Citizen_portal/` | Member 1 | React Native, Expo (SDK 58), TypeScript | `8081` (Web / Expo Go) |
| `ai-service/` | Member 2 | Python, FastAPI, Gemini Vision, Pillow, ImageHash | `5001` |
| `backend/` | Member 3 | Node.js, Express.js, Supabase PostgreSQL, JWT | `5000` |
| `government-portal/` | Member 4 | React, TypeScript, Vite, Tailwind CSS, Leaflet, Recharts | `5173` |

```text
Citizen App (Phone / Web :8081) ──▶ Backend REST API (:5000) ──▶ Supabase PostgreSQL
                                           │      ▲
                                           ▼      │
                                    AI Service (:5001, Gemini Vision)
                                           ▲
Government Officer Portal (:5173) ─────────┘ (via Backend :5000)
```

---

## Prerequisites

- **Node.js** `v20+` (tested on `v24.11.1`) and **npm**
- **Python** `3.11+` (`py` launcher on Windows)
- **Supabase** PostgreSQL project (Connection String URI, Session Pooler port `5432`)
- **Google Gemini API Key** (for live image analysis & Real-vs-Fake verification)
- **Expo Go** app on Android/iOS (for testing on a physical phone)

---

## 1. Backend & Supabase Setup (`backend/`, port `5000`)

**PowerShell:**
```powershell
cd backend
npm install
Copy-Item .env.example .env
```

**Command Prompt (`cmd`):**
```cmd
cd backend
npm install
copy .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
DATABASE_URL=postgresql://postgres.<PROJECT_REF>:<DB_PASSWORD>@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres
JWT_SECRET=your_strong_secret_here
AI_SERVICE_URL=http://127.0.0.1:5001
AI_SERVICE_TIMEOUT_MS=45000
```

Initialize tables, departments, and demo accounts in Supabase, then start the server:
```powershell
npm run db:init
npm run dev
```

- Health check: `http://localhost:5000/api/health`

---

## 2. AI & Verification Service Setup (`ai-service/`, port `5001`)

**PowerShell:**
```powershell
cd ai-service
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

**Command Prompt (`cmd`):**
```cmd
cd ai-service
py -m venv .venv
.\.venv\Scripts\activate.bat
pip install -r requirements.txt
copy .env.example .env
```

Edit `ai-service/.env` and add your Gemini API key:
```env
PORT=5001
GEMINI_API_KEY=your_gemini_api_key_here
MAIN_BACKEND_URL=http://localhost:5000
```

Start the AI service:
```powershell
.\.venv\Scripts\uvicorn.exe main:app --host 0.0.0.0 --port 5001
```

- Swagger Docs: `http://localhost:5001/docs`
- Health check: `http://localhost:5001/api/ai/health` (confirm `"gemini": "CONFIGURED"`)

---

## 3. Government Officer Portal Website (`government-portal/`, port `5173`)

```powershell
cd government-portal
npm install
```

Create `government-portal/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_ENABLE_DEMO_FALLBACK=false
```

Start the portal:
```powershell
npm run dev
```

- Open in browser: `http://localhost:5173`
- **Seeded Officer Login:** `officer.roads@civicai.local` / `CivicAI@2026`
- **Seeded Admin Login:** `admin@civicai.local` / `CivicAI@2026`

---

## 4. Citizen App — Web & Mobile Phone (`Citizen_portal/`, port `8081`)

```powershell
cd Citizen_portal
npm install
npx expo install react-dom react-native-web
```

### Option A: Run on Laptop Web Browser
Create `Citizen_portal/.env`:
```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:5000/api
```
Start Expo Web:
```powershell
npx expo start --web
```
Open `http://localhost:8081`.

### Option B: Run on Physical Phone (Expo Go)
1. Connect your laptop and phone to the **same Wi-Fi / Mobile Hotspot**.
2. Find your laptop's Wi-Fi IPv4 address:
   - **PowerShell:**
     ```powershell
     Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -eq "Wi-Fi" } | Select-Object IPAddress
     ```
   - **Command Prompt (`cmd`):**
     ```cmd
     ipconfig | findstr /i "IPv4"
     ```
3. Set `Citizen_portal/.env` to your laptop's IP:
   ```env
   EXPO_PUBLIC_API_BASE_URL=http://<YOUR_LAPTOP_WIFI_IP>:5000/api
   ```
4. Allow port `5000` through Windows Firewall (run once):
   - **PowerShell:** (click **Yes** on the Admin prompt)
     ```powershell
     Start-Process powershell -Verb RunAs -ArgumentList '-Command', 'New-NetFirewallRule -DisplayName "CivicAI Backend 5000" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow'
     ```
   - **Command Prompt (`cmd` — Run as Administrator):**
     ```cmd
     netsh advfirewall firewall add rule name="CivicAI Backend 5000" dir=in action=allow protocol=TCP localport=5000
     ```
5. Verify on your phone's browser that `http://<YOUR_LAPTOP_WIFI_IP>:5000/api/health` returns `{"status":"ok"}`.
6. Start Expo in LAN mode and scan the QR code with **Expo Go**:
   ```powershell
   npx expo start --lan --clear
   ```

- **Seeded Citizen Login:** `citizen@civicai.local` / `CivicAI@2026` (or register a new citizen account in the app).

---

## Launch All 4 Services at Once

**PowerShell:**
```powershell
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ai-service; .\.venv\Scripts\uvicorn.exe main:app --host 0.0.0.0 --port 5001"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd government-portal; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd Citizen_portal; npx expo start --lan"
```

**Command Prompt (`cmd`):**
```cmd
start cmd /k "cd ai-service && .\.venv\Scripts\uvicorn.exe main:app --host 0.0.0.0 --port 5001"
start cmd /k "cd backend && npm run dev"
start cmd /k "cd government-portal && npm run dev"
start cmd /k "cd Citizen_portal && npx expo start --lan"
```

---

## Running Tests

- **Backend:** `cd backend && npm test`
- **AI Service:** `cd ai-service && .\.venv\Scripts\python.exe -m pytest`
- **Government Portal:** `cd government-portal && npm test`
- **Citizen Portal Typecheck:** `cd Citizen_portal && npx tsc --noEmit`
