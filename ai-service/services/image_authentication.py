import io
from PIL import Image

from schemas.verification_schema import AuthenticityAssessment


class ImageAuthenticationService:
    async def assess(
        self,
        image_bytes: bytes,
        metadata: dict,
        image_source: str | None,
        gemini_authenticity_risk: str = "UNKNOWN",
        visual_anomalies: list[str] | None = None,
    ) -> AuthenticityAssessment:
        anomalies = list(visual_anomalies or [])
        exif = metadata or {}
        metadata_available = bool(exif)
        if not metadata_available:
            anomalies.append("EXIF metadata is missing or unavailable")

        try:
            with Image.open(io.BytesIO(image_bytes)) as image:
                image.verify()
        except Exception:
            return AuthenticityAssessment(
                risk_level="HIGH_RISK",
                metadata_available=metadata_available,
                visual_anomalies=["Corrupted or unreadable image data"],
                possible_synthetic_content="Inconclusive",
                human_review_required=True,
                explanation="Image integrity could not be established.",
            )

        if gemini_authenticity_risk == "HIGH_RISK":
            risk = "HIGH_RISK"
        elif gemini_authenticity_risk == "REVIEW_REQUIRED" or anomalies:
            risk = "REVIEW_REQUIRED"
        else:
            risk = "LOW_RISK"

        explanation = (
            "Available integrity and metadata signals were considered, but they do not prove authenticity."
            if risk != "LOW_RISK"
            else "No suspicious integrity signals were found; this is not proof of authenticity."
        )
        if not metadata_available:
            explanation = "Available signals are insufficient to establish image authenticity."
        return AuthenticityAssessment(
            risk_level=risk,
            metadata_available=metadata_available,
            visual_anomalies=anomalies,
            possible_synthetic_content="Inconclusive",
            human_review_required=risk in {"REVIEW_REQUIRED", "HIGH_RISK", "UNKNOWN"},
            explanation=explanation,
        )
