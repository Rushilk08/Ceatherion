from types import SimpleNamespace

import pytest

import controllers.complaint_controller as complaint_controller
from controllers.complaint_controller import ComplaintController
from schemas.ai_response_schema import (
    ComplaintAnalysis,
    GeminiClassificationResponse,
    GeminiResponse,
    ImageAnalysis,
)
from schemas.verification_schema import (
    AuthenticityAssessment,
    DuplicateAssessment,
    PriorityResult,
    VerificationResult,
)


@pytest.mark.asyncio
async def test_text_classification_follows_exhausted_image_analysis(monkeypatch):
    call_order = []

    class FakeGeminiService:
        async def analyze_image(self, image_bytes, description, mime_type="image/jpeg"):
            call_order.append("image")
            return GeminiResponse(
                success=False,
                image_analysis=ImageAnalysis(
                    limitations=[
                        "Image analysis unavailable after retrying all configured Gemini models."
                    ],
                    needs_human_review=True,
                ),
            )

        async def classify(self, description, *args, **kwargs):
            call_order.append("text")
            return GeminiClassificationResponse(
                success=True,
                complaint_analysis=ComplaintAnalysis(
                    summary=description,
                    category="Road Damage",
                    suggested_department="Road Department",
                    priority="MID",
                    priority_reason="Text classification completed.",
                ),
            )

        @staticmethod
        def _rule_category(description):
            return "Road Damage"

    class FakeAuthenticator:
        async def assess(self, *args, **kwargs):
            return AuthenticityAssessment(
                risk_level="UNKNOWN",
                human_review_required=True,
            )

    class FakePriority:
        def calculate(self, *args, **kwargs):
            return PriorityResult(
                priority="MID",
                priority_score=50,
                reason="Test result.",
            )

    class FakeVerifier:
        def verify(self, *args, **kwargs):
            return VerificationResult(
                verification_status="REVIEW_REQUIRED",
                department_verified=True,
                priority_verified=True,
                duplicate_review_required=False,
                image_review_required=True,
                safety_review_required=False,
                final_department="Road Department",
            )

    class FakeRouter:
        async def route(self, payload):
            return {"routed": False, "status": "ROUTING_PENDING"}

    async def fake_validate_upload(*args, **kwargs):
        return b"validated-image", {"metadata": {}}

    monkeypatch.setattr(complaint_controller, "validate_upload", fake_validate_upload)
    monkeypatch.setattr(complaint_controller, "sha256_bytes", lambda data: "sha256")
    monkeypatch.setattr(complaint_controller, "perceptual_hash", lambda data: "phash")
    monkeypatch.setattr(
        complaint_controller.duplicate_service,
        "check",
        lambda **kwargs: DuplicateAssessment(),
    )

    controller = ComplaintController()
    controller.gemini = FakeGeminiService()
    controller.authenticator = FakeAuthenticator()
    controller.priority = FakePriority()
    controller.verifier = FakeVerifier()
    controller.router = FakeRouter()

    result = await controller.process(
        complaint_id="CIV-TEST",
        description="A pothole on the road",
        image=SimpleNamespace(content_type="image/jpeg"),
        latitude=None,
        longitude=None,
        timestamp=None,
        image_source=None,
        existing_complaints=[],
    )

    assert call_order == ["image", "text"]
    assert result["processing_status"] == "PARTIAL"
