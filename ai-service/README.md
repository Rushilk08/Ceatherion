# CivicAI AI Intelligence & Verification Service

Independent FastAPI service for complaint image analysis, duplicate detection, classification, priority calculation, verification, and routing to the main CivicAI backend.

## Setup

```powershell
cd ai-service
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Configure `GEMINI_API_KEY` in `.env`. Gemini handles both image analysis and complaint text classification. The configured primary and fallback models are retried on Gemini 503 `UNAVAILABLE` responses with exponential backoff. Without a provider key, the service uses clearly labeled deterministic/mock responses; mock mode cannot generate an image-based description, so the Citizen Portal asks the user to describe the issue manually.

## Run

```powershell
uvicorn main:app --reload --port 5001
```

Swagger: `http://localhost:5001/docs`

## Main endpoint

`POST /api/ai/process-complaint`

Multipart fields:

- `complaint_id` (required)
- `description` (required)
- `image` (required)
- `latitude`, `longitude`, `timestamp`, `image_source`
- `existing_complaints` (optional JSON array)

Example:

```powershell
curl.exe -X POST "http://localhost:5001/api/ai/process-complaint" ^
  -F "complaint_id=CIV-001" ^
  -F "description=Large pothole near the college" ^
  -F "latitude=12.2958" ^
  -F "longitude=76.6394" ^
  -F "image=@sample.jpg"
```

The result contains image hashes, AI analysis, duplicate assessment, priority, verification, and routing status. The service never claims a mock response is a live AI result.
Images classified as `HIGH_RISK` are blocked from forwarding to the main backend. `REVIEW_REQUIRED` images are not automatically blocked and remain subject to review.

## Main backend integration

Set `MAIN_BACKEND_URL` and `MAIN_BACKEND_AI_ENDPOINT`. The service POSTs an idempotent JSON payload to:

`{MAIN_BACKEND_URL}{MAIN_BACKEND_AI_ENDPOINT}`

The main backend owns complaint and incident persistence. Accepted responses use HTTP 2xx. Unavailable backends return `ROUTING_PENDING`; the result is preserved and may be retried safely.
