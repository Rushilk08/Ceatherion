import json
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, File, Form, UploadFile, HTTPException, Query

from config.settings import get_settings
from controllers.complaint_controller import ComplaintController
from middleware.upload_validation import validate_upload
from services.gemini_service import GeminiService
from services.duplicate_detection import DuplicateDetectionService
from services.image_authentication import ImageAuthenticationService
from services.priority_engine import PriorityEngine
from services.verification_engine import VerificationEngine
from services.routing_service import RoutingService
from utils.hash_utils import sha256_bytes, perceptual_hash


router = APIRouter(prefix="/api/ai", tags=["CivicAI AI"])
controller = ComplaintController()


@router.post("/process-complaint")
async def process_complaint(
    complaint_id: str = Form(...),
    description: str = Form(...),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    timestamp: Optional[datetime] = Form(None),
    image_source: Optional[str] = Form(None),
    existing_complaints: str = Form("[]"),
    image: UploadFile = File(...),
):
    try:
        records = json.loads(existing_complaints)
        if not isinstance(records, list):
            records = []
    except json.JSONDecodeError:
        records = []
    return await controller.process(
        complaint_id, description, image, latitude, longitude, timestamp, image_source, records
    )


@router.post("/analyze-image")
async def analyze_image(image: UploadFile = File(...), description: str = Form("")):
    settings = get_settings()
    data, _ = await validate_upload(image, settings.max_image_size_mb)
    result = await GeminiService().analyze_image(
        data,
        description,
        image.content_type or "image/jpeg",
    )
    return result.model_dump()


@router.post("/authenticate-image")
async def authenticate_image(
    image: UploadFile = File(...),
    image_source: Optional[str] = Form(None),
    gemini_authenticity_risk: str = Form("UNKNOWN"),
):
    settings = get_settings()
    data, info = await validate_upload(image, settings.max_image_size_mb)
    result = await ImageAuthenticationService().assess(
        data, info["metadata"], image_source, gemini_authenticity_risk
    )
    return {"authenticity_assessment": result.model_dump()}


@router.post("/check-duplicate")
async def check_duplicate(
    complaint_id: str = Form(...),
    category: str = Form("Other Civic Issues"),
    description: str = Form(""),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    timestamp: Optional[datetime] = Form(None),
    image: UploadFile = File(...),
):
    settings = get_settings()
    data, _ = await validate_upload(image, settings.max_image_size_mb)
    result = DuplicateDetectionService().check(
        complaint_id,
        sha256_bytes(data),
        perceptual_hash(data),
        latitude,
        longitude,
        timestamp,
        category,
        description,
        "",
    )
    return {"duplicate_assessment": result.model_dump()}


@router.post("/classify-complaint")
async def classify_complaint(
    description: str = Form(...),
    image_description: str = Form(""),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
):
    result = await GeminiService().classify(description, image_description, None, latitude, longitude)
    return result.model_dump()


@router.post("/calculate-priority")
async def calculate_priority(
    category: str = Form("Other Civic Issues"),
    ai_priority: str = Form("LOW"),
    severity: str = Form(""),
    affected_people: str = Form(""),
    duration: str = Form(""),
    infrastructure_impact: str = Form(""),
    injury_reported: bool = Form(False),
    life_threatening_risk: bool = Form(False),
    immediate_danger_indicated: bool = Form(False),
):
    from schemas.ai_response_schema import SafetyAssessment

    safety = SafetyAssessment(
        injury_reported=injury_reported,
        life_threatening_risk=life_threatening_risk,
        immediate_danger_indicated=immediate_danger_indicated,
        needs_urgent_human_review=life_threatening_risk or immediate_danger_indicated,
    )
    result = PriorityEngine().calculate(
        category, ai_priority, safety, severity, affected_people, duration, infrastructure_impact
    )
    return result.model_dump()


@router.post("/verify-complaint")
async def verify_complaint(payload: dict):
    result = VerificationEngine().verify(
        category=payload.get("category", ""),
        suggested_department=payload.get("suggested_department", ""),
        latitude=payload.get("latitude"),
        longitude=payload.get("longitude"),
        duplicate=payload.get("duplicate_assessment", {}),
        image_relevant=payload.get("image_relevant", False),
        description_consistent=payload.get("description_consistent", False),
        authenticity_risk=payload.get("authenticity_risk", "UNKNOWN"),
        safety=payload.get("safety_assessment", {}),
        priority=payload.get("priority", "LOW"),
        needs_review=payload.get("needs_review", False),
    )
    return result.model_dump()


@router.post("/route-complaint")
async def route_complaint(payload: dict):
    if "complaint_id" not in payload:
        raise HTTPException(status_code=422, detail="complaint_id is required.")
    return await RoutingService().route(payload)


@router.get("/health")
async def health():
    settings = get_settings()
    return {
        "success": True,
        "status": "HEALTHY",
        "providers": {
            "gemini": "CONFIGURED" if settings.gemini_api_key else "MOCK_MODE",
        },
        "gemini_model": settings.gemini_model,
        "gemini_fallback_models": settings.gemini_fallback_models,
        "gemini_retry_attempts": settings.gemini_retry_attempts,
        "mock_mode": not settings.gemini_api_key,
    }
