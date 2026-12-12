from datetime import datetime, timezone
from typing import Optional

from fastapi import UploadFile

from config.settings import get_settings
from middleware.upload_validation import validate_upload
from services.gemini_service import GeminiService
from services.duplicate_detection import DuplicateDetectionService
from services.image_authentication import ImageAuthenticationService
from services.priority_engine import PriorityEngine
from services.verification_engine import VerificationEngine
from services.routing_service import RoutingService
from utils.hash_utils import sha256_bytes, perceptual_hash


duplicate_service = DuplicateDetectionService()


class ComplaintController:
    def __init__(self) -> None:
        self.gemini = GeminiService()
        self.authenticator = ImageAuthenticationService()
        self.priority = PriorityEngine()
        self.verifier = VerificationEngine()
        self.router = RoutingService()

    async def process(
        self,
        complaint_id: str,
        description: str,
        image: UploadFile,
        latitude: Optional[float],
        longitude: Optional[float],
        timestamp: Optional[datetime],
        image_source: Optional[str],
        existing_complaints: list[dict],
    ) -> dict:
        settings = get_settings()
        data, image_info = await validate_upload(image, settings.max_image_size_mb)
        sha256 = sha256_bytes(data)
        phash = perceptual_hash(data)

        gemini = await self.gemini.analyze_image(
            data,
            description,
            image.content_type or "image/jpeg",
        )
        image_analysis = gemini.image_analysis

        preliminary_category = (
            image_analysis.issue_category
            if image_analysis.issue_category in {
                "Road Damage", "Water Supply", "Sanitation", "Electricity", "Other Civic Issues"
            }
            else self.gemini._rule_category(description)
        )
        duplicate = duplicate_service.check(
            complaint_id=complaint_id,
            sha256=sha256,
            phash=phash,
            latitude=latitude,
            longitude=longitude,
            timestamp=timestamp,
            category=preliminary_category,
            description=description,
            image_description=image_analysis.description,
            existing_complaints=existing_complaints,
        )

        authenticity = await self.authenticator.assess(
            data,
            image_info["metadata"],
            image_source,
            image_analysis.authenticity_risk,
            ["Visual analysis was inconclusive"] if not image_analysis.description_consistent else [],
        )

        classification = await self.gemini.classify(
            description,
            image_analysis.description,
            duplicate.model_dump(),
            latitude,
            longitude,
        )
        analysis = classification.complaint_analysis

        priority = self.priority.calculate(
            category=analysis.category,
            ai_priority=analysis.priority,
            safety=analysis.safety_assessment,
            severity=image_analysis.visual_issue,
            affected_people=description,
            duration=description,
            infrastructure_impact=image_analysis.visual_issue,
        )
        verification = self.verifier.verify(
            category=analysis.category,
            suggested_department=analysis.suggested_department,
            latitude=latitude,
            longitude=longitude,
            duplicate=duplicate.model_dump(),
            image_relevant=image_analysis.image_relevant,
            description_consistent=image_analysis.description_consistent,
            authenticity_risk=authenticity.risk_level,
            safety=analysis.safety_assessment.model_dump(),
            priority=priority.priority,
            needs_review=analysis.needs_review,
        )

        payload = {
            "complaint_id": complaint_id,
            "summary": analysis.summary,
            "category": analysis.category,
            "department": verification.final_department,
            "priority": priority.priority,
            "priority_score": priority.priority_score,
            "safety_assessment": analysis.safety_assessment.model_dump(),
            "duplicate_assessment": duplicate.model_dump(),
            "image_authenticity": authenticity.model_dump(),
            "verification": verification.model_dump(),
        }
        routing = await self.router.route(payload)
        submission_blocked = routing["status"] == "SUBMISSION_BLOCKED"
        if submission_blocked:
            processing_status = "BLOCKED"
        elif gemini.success and classification.success:
            processing_status = "COMPLETED"
        elif not gemini.success and not classification.success:
            processing_status = "AI_PROCESSING_FAILED"
        else:
            processing_status = "PARTIAL"
        return {
            "success": routing["routed"],
            "complaint_id": complaint_id,
            "processing_status": processing_status,
            "status": (
                routing["status"]
                if submission_blocked or routing["status"] == "ROUTING_PENDING"
                else verification.verification_status
            ),
            "image": {
                "sha256": sha256,
                "phash": phash,
                "analysis": image_analysis.model_dump(),
                "authenticity": authenticity.model_dump(),
            },
            "complaint_analysis": analysis.model_dump(),
            "priority": priority.model_dump(),
            "duplicate_assessment": duplicate.model_dump(),
            "verification": verification.model_dump(),
            "routing": routing,
            "payload_sent": None if submission_blocked else payload,
        }
