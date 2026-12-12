import pytest
from types import SimpleNamespace

from services.gemini_service import GeminiService


@pytest.mark.asyncio
async def test_gemini_mock_mode_is_explicit(monkeypatch):
    monkeypatch.setattr(
        "services.gemini_service.get_settings",
        lambda: SimpleNamespace(gemini_api_key="", gemini_model="mock"),
    )
    result = await GeminiService().analyze_image(b"not-a-real-image", "pothole")
    assert result.success is True
    assert result.image_analysis.mock is True
    assert result.image_analysis.needs_human_review is True


@pytest.mark.asyncio
async def test_gemini_text_classification_mock_is_explicit(monkeypatch):
    monkeypatch.setattr(
        "services.gemini_service.get_settings",
        lambda: SimpleNamespace(gemini_api_key=""),
    )
    result = await GeminiService().classify("Large pothole on the road")
    assert result.success is True
    assert result.complaint_analysis.category == "Road Damage"
    assert result.complaint_analysis.suggested_department == "Road Department"
    assert result.complaint_analysis.mock is True


@pytest.mark.asyncio
async def test_gemini_image_prompt_checks_for_synthetic_or_manipulated_visuals(monkeypatch):
    captured_contents = []

    class FakeModels:
        async def generate_content(self, *, model, contents, **kwargs):
            captured_contents.extend(contents)
            return SimpleNamespace(
                text=(
                    '{"detected_objects":[],"visual_issue":"Unclear image",'
                    '"issue_category":"Other Civic Issues","description":"Unclear image",'
                    '"severity_indicators":[],"image_relevant":false,'
                    '"description_consistent":false,"authenticity_risk":"REVIEW_REQUIRED",'
                    '"needs_human_review":true,"limitations":[]}'
                )
            )

    class FakeClient:
        def __init__(self, *, api_key):
            self.aio = SimpleNamespace(models=FakeModels(), aclose=self.close)

        async def close(self):
            return None

    settings = SimpleNamespace(
        gemini_api_key="test-key",
        gemini_model="gemini-2.5-flash",
        gemini_fallback_models=[],
        gemini_retry_attempts=1,
        gemini_retry_backoff_seconds=0,
    )
    monkeypatch.setattr("services.gemini_service.get_settings", lambda: settings)
    monkeypatch.setattr("google.genai.Client", FakeClient)

    result = await GeminiService().analyze_image(b"image-bytes", "A reported issue")

    prompt = captured_contents[1]
    assert "AI-generated or digitally manipulated" in prompt
    assert "missing EXIF" in prompt
    assert "citizen's problem-description field" in prompt
    assert result.image_analysis.authenticity_risk == "REVIEW_REQUIRED"


@pytest.mark.asyncio
async def test_analyze_image_endpoint_passes_uploaded_mime_type(monkeypatch):
    import routes.complaint_routes as complaint_routes

    received = {}

    class FakeGeminiService:
        async def analyze_image(self, image_bytes, description, mime_type):
            received["image_bytes"] = image_bytes
            received["description"] = description
            received["mime_type"] = mime_type
            return SimpleNamespace(model_dump=lambda: {"success": True})

    async def fake_validate_upload(image, max_size):
        return b"uploaded-image", {}

    monkeypatch.setattr(
        complaint_routes,
        "get_settings",
        lambda: SimpleNamespace(max_image_size_mb=10),
    )
    monkeypatch.setattr(complaint_routes, "validate_upload", fake_validate_upload)
    monkeypatch.setattr(complaint_routes, "GeminiService", FakeGeminiService)

    response = await complaint_routes.analyze_image(
        image=SimpleNamespace(content_type="image/png"),
        description="",
    )

    assert response == {"success": True}
    assert received == {
        "image_bytes": b"uploaded-image",
        "description": "",
        "mime_type": "image/png",
    }


@pytest.mark.asyncio
async def test_gemini_retries_503_before_accepting_primary_model(monkeypatch):
    from google.genai import errors

    delays = []
    calls = []
    image_prompts = []

    class FakeModels:
        async def generate_content(self, *, model, **kwargs):
            calls.append(model)
            image_prompts.append(kwargs["contents"][1])
            if len(calls) <= 2:
                raise errors.ServerError(
                    code=503,
                    response_json={"error": {"status": "UNAVAILABLE", "message": "busy"}},
                )
            return SimpleNamespace(
                text=(
                    '{"detected_objects":["Road"],"visual_issue":"Pothole",'
                    '"issue_category":"Road Damage","description":"Pothole on road",'
                    '"severity_indicators":[],"image_relevant":true,'
                    '"description_consistent":true,"authenticity_risk":"UNKNOWN",'
                    '"needs_human_review":false,"limitations":[]}'
                )
            )

    class FakeClient:
        def __init__(self, *, api_key):
            self.aio = SimpleNamespace(
                models=FakeModels(),
                aclose=self.close,
            )

        async def close(self):
            return None

    settings = SimpleNamespace(
        gemini_api_key="test-key",
        gemini_model="gemini-2.5-flash",
        gemini_fallback_models=[
            "gemini-3.8-flash",
            "gemini-3.7-flash",
        ],
        gemini_retry_attempts=3,
        gemini_retry_backoff_seconds=2,
    )
    monkeypatch.setattr("services.gemini_service.get_settings", lambda: settings)
    monkeypatch.setattr("google.genai.Client", FakeClient)
    monkeypatch.setattr(
        "services.gemini_service.asyncio.sleep",
        lambda delay: _record_delay(delays, delay),
    )

    result = await GeminiService().analyze_image(b"image-bytes", "Pothole")

    assert result.success is True
    assert result.image_analysis.description == "Pothole on road"
    assert "concise, useful report sentence based only on visible image details" in image_prompts[-1]
    assert "Do not use generic text, copy the citizen description" in image_prompts[-1]
    assert calls == ["gemini-2.5-flash"] * 3
    assert delays == [2, 4]


@pytest.mark.asyncio
async def test_gemini_uses_next_model_only_after_primary_retries(monkeypatch):
    from google.genai import errors

    delays = []
    calls = []

    class FakeModels:
        async def generate_content(self, *, model, **kwargs):
            calls.append(model)
            if model != "gemini-3.8-flash":
                raise errors.ServerError(
                    code=503,
                    response_json={"error": {"status": "UNAVAILABLE", "message": "busy"}},
                )
            return SimpleNamespace(
                text=(
                    '{"detected_objects":[],"visual_issue":"No issue identified",'
                    '"issue_category":"Other Civic Issues","description":"Unclear image",'
                    '"severity_indicators":[],"image_relevant":false,'
                    '"description_consistent":false,"authenticity_risk":"UNKNOWN",'
                    '"needs_human_review":true,"limitations":[]}'
                )
            )

    class FakeClient:
        def __init__(self, *, api_key):
            self.aio = SimpleNamespace(models=FakeModels(), aclose=self.close)

        async def close(self):
            return None

    settings = SimpleNamespace(
        gemini_api_key="test-key",
        gemini_model="gemini-2.5-flash",
        gemini_fallback_models=[
            "gemini-3.8-flash",
            "gemini-3.7-flash",
        ],
        gemini_retry_attempts=3,
        gemini_retry_backoff_seconds=2,
    )
    monkeypatch.setattr("services.gemini_service.get_settings", lambda: settings)
    monkeypatch.setattr("google.genai.Client", FakeClient)
    monkeypatch.setattr(
        "services.gemini_service.asyncio.sleep",
        lambda delay: _record_delay(delays, delay),
    )

    result = await GeminiService().analyze_image(b"image-bytes", "Pothole")

    assert result.success is True
    assert calls == [
        "gemini-2.5-flash",
        "gemini-2.5-flash",
        "gemini-2.5-flash",
        "gemini-3.8-flash",
    ]
    assert delays == [2, 4]


@pytest.mark.asyncio
async def test_gemini_fails_image_analysis_only_after_all_model_retries(monkeypatch):
    from google.genai import errors

    delays = []
    calls = []

    class FakeModels:
        async def generate_content(self, *, model, **kwargs):
            calls.append(model)
            raise errors.ServerError(
                code=503,
                response_json={"error": {"status": "UNAVAILABLE", "message": "busy"}},
            )

    class FakeClient:
        def __init__(self, *, api_key):
            self.aio = SimpleNamespace(models=FakeModels(), aclose=self.close)

        async def close(self):
            return None

    models = [
        "gemini-2.5-flash",
        "gemini-3.8-flash",
        "gemini-3.7-flash",
    ]
    settings = SimpleNamespace(
        gemini_api_key="test-key",
        gemini_model=models[0],
        gemini_fallback_models=models,
        gemini_retry_attempts=3,
        gemini_retry_backoff_seconds=2,
    )
    monkeypatch.setattr("services.gemini_service.get_settings", lambda: settings)
    monkeypatch.setattr("google.genai.Client", FakeClient)
    monkeypatch.setattr(
        "services.gemini_service.asyncio.sleep",
        lambda delay: _record_delay(delays, delay),
    )

    result = await GeminiService().analyze_image(b"image-bytes", "Pothole")

    assert result.success is False
    assert result.image_analysis.needs_human_review is True
    assert calls == [model for model in models for _ in range(3)]
    assert delays == [2, 4, 2, 4, 2, 4]


async def _record_delay(delays, delay):
    delays.append(delay)
