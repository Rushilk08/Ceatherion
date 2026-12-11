import io

import pytest
from PIL import Image

from config.settings import get_settings
from services.gemini_service import GeminiService


@pytest.mark.asyncio
async def test_live_gemini_classification():
    settings = get_settings()
    if not settings.gemini_api_key:
        pytest.skip("GEMINI_API_KEY is not configured")

    result = await GeminiService().classify("Large pothole near the college entrance")

    assert result.complaint_analysis.mock is False
    assert result.success is True
    assert result.complaint_analysis.category in {
        "Road Damage",
        "Water Supply",
        "Sanitation",
        "Electricity",
        "Other Civic Issues",
    }


@pytest.mark.asyncio
async def test_live_gemini_connection():
    settings = get_settings()
    if not settings.gemini_api_key:
        pytest.skip("GEMINI_API_KEY is not configured")

    buffer = io.BytesIO()
    Image.new("RGB", (32, 32), (120, 120, 120)).save(buffer, format="JPEG")
    result = await GeminiService().analyze_image(
        buffer.getvalue(),
        "A pothole is visible on a road.",
    )

    assert result.image_analysis.mock is False
    assert result.success is True
