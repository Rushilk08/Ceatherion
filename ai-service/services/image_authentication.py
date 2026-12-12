import io
from PIL import Image, ImageStat

from schemas.verification_schema import AuthenticityAssessment

AI_SOFTWARE_MARKERS = (
    "midjourney",
    "dall-e",
    "dalle",
    "stable diffusion",
    "comfyui",
    "automatic1111",
    "firefly",
    "ideogram",
    "leonardo.ai",
    "bing image creator",
    "ai generated",
    "ai-generated",
    "c2pa",
    "chatgpt",
    "imagen",
)

EDITING_SOFTWARE_MARKERS = (
    "photoshop",
    "gimp",
    "canva",
    "snapseed",
    "picsart",
    "lightroom",
)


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

        try:
            with Image.open(io.BytesIO(image_bytes)) as image:
                image.verify()
            with Image.open(io.BytesIO(image_bytes)) as img:
                width, height = img.size
                img_format = (img.format or "").upper()
                info_text = " ".join(
                    f"{k}:{v}" for k, v in (img.info or {}).items()
                ).lower()
                rgb = img.convert("RGB")
                stat = ImageStat.Stat(rgb)
                avg_stddev = sum(stat.stddev) / 3.0
        except Exception:
            return AuthenticityAssessment(
                risk_level="HIGH_RISK",
                metadata_available=metadata_available,
                visual_anomalies=["Corrupted or unreadable image data"],
                possible_synthetic_content="Inconclusive",
                human_review_required=True,
                explanation="Image integrity could not be established.",
            )

        exif_text = " ".join(f"{k}:{v}" for k, v in exif.items()).lower()
        header_sample = image_bytes[:8192].decode("latin-1", errors="ignore").lower()
        combined_meta = f"{exif_text} {info_text} {header_sample}"

        ai_marker_hit = next((m for m in AI_SOFTWARE_MARKERS if m in combined_meta), None)
        edit_marker_hit = next((m for m in EDITING_SOFTWARE_MARKERS if m in combined_meta), None)

        if ai_marker_hit:
            anomalies.append(f"AI generation signature detected ({ai_marker_hit})")
        if edit_marker_hit:
            anomalies.append(f"Image editing software marker detected ({edit_marker_hit})")
        if width < 120 or height < 120:
            anomalies.append(f"Image resolution too small ({width}x{height}) for real evidence")
        if avg_stddev < 5.0:
            anomalies.append("Image appears blank or synthetically uniform")

        has_camera_exif = any(
            k in exif for k in ("Make", "Model", "DateTimeOriginal", "LensModel")
        )
        if not metadata_available:
            anomalies.append("EXIF metadata is missing or unavailable")
        elif not has_camera_exif and img_format == "PNG":
            anomalies.append("PNG image without camera EXIF (possible screenshot or download)")

        if (
            gemini_authenticity_risk == "HIGH_RISK"
            or ai_marker_hit is not None
            or avg_stddev < 5.0
            or width < 120
            or height < 120
        ):
            risk = "HIGH_RISK"
            synthetic = "Likely synthetic, edited, or non-authentic"
            explanation = "; ".join(anomalies) if anomalies else "Flagged as high-risk / non-authentic by AI inspection."
        elif gemini_authenticity_risk == "REVIEW_REQUIRED" or edit_marker_hit is not None or anomalies:
            risk = "REVIEW_REQUIRED"
            synthetic = "Inconclusive"
            explanation = (
                "; ".join(anomalies)
                if anomalies
                else "Available integrity and metadata signals require review."
            )
        else:
            risk = "LOW_RISK"
            synthetic = "Unlikely"
            explanation = "No suspicious integrity signals were found; camera/image checks passed."

        return AuthenticityAssessment(
            risk_level=risk,
            metadata_available=metadata_available,
            visual_anomalies=anomalies,
            possible_synthetic_content=synthetic,
            human_review_required=risk in {"REVIEW_REQUIRED", "HIGH_RISK", "UNKNOWN"},
            explanation=explanation,
        )
