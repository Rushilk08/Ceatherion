import asyncio
import json

from google.genai import errors, types
from pydantic import ValidationError

from config.settings import get_settings
from schemas.ai_response_schema import (
    ComplaintAnalysis,
    GeminiClassificationResponse,
    GeminiResponse,
    ImageAnalysis,
    SafetyAssessment,
)


class GeminiService:
    async def analyze_image(
        self,
        image_bytes: bytes,
        description: str = "",
        mime_type: str = "image/jpeg",
    ) -> GeminiResponse:
        settings = get_settings()
        if not settings.gemini_api_key:
            return GeminiResponse(
                success=True,
                image_analysis=ImageAnalysis(
                    limitations=["Gemini API key is unavailable; mock response generated."],
                    mock=True,
                ),
            )

        prompt = (
            "Analyze this citizen complaint image for visible public infrastructure issues. "
            "Describe only what can be seen; do not infer confirmed danger or injury. "
            "Compare the image with the citizen's description and clearly state uncertainty. "
            "Assess whether the image appears AI-generated or digitally manipulated. Look for "
            "visual evidence such as inconsistent lighting or shadows, impossible geometry, "
            "unnatural or repeated textures, distorted fine details or text, and compositing "
            "artifacts. Use visual evidence only; missing EXIF, compression, low resolution, or "
            "image quality alone do not prove manipulation. Use HIGH_RISK only for clear visual "
            "evidence, REVIEW_REQUIRED for suspicious or inconclusive evidence, and LOW_RISK "
            "only when no suspicious visual evidence is visible. Do not claim certainty or "
            "image provenance. "
            "Write description as a concise, plain-language complaint summary suitable for the "
            "citizen's problem-description field. Include only visible facts and do not invent "
            "a location, cause, or impact. Include visible text or signage when it helps describe "
            "the issue. "
            "Return JSON with detected_objects (array of strings), visual_issue (string), "
            "issue_category (approved category), description (string), severity_indicators "
            "(array of strings), image_relevant (boolean), description_consistent (boolean), "
            "authenticity_risk (LOW_RISK, REVIEW_REQUIRED, HIGH_RISK, or UNKNOWN), "
            "needs_human_review (boolean), and limitations (array of strings). "
            f"Citizen description: {description}"
        )
        content = [
            types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
            prompt,
        ]
        response_text, error = await self._generate_json(content, settings)
        if response_text is None:
            return GeminiResponse(
                success=False,
                image_analysis=ImageAnalysis(
                    limitations=[
                        "Image analysis unavailable after retrying all configured Gemini models.",
                        error or "No Gemini response was returned.",
                        "Text-only classification will continue.",
                    ],
                    needs_human_review=True,
                ),
            )

        try:
            analysis = ImageAnalysis.model_validate(json.loads(response_text))
        except (json.JSONDecodeError, ValidationError) as exc:
            return GeminiResponse(
                success=False,
                image_analysis=ImageAnalysis(
                    limitations=[f"Gemini image response did not match the required schema: {exc}"],
                    needs_human_review=True,
                ),
            )
        return GeminiResponse(success=True, image_analysis=analysis)

    async def classify(
        self,
        description: str,
        image_description: str = "",
        duplicate_assessment: dict | None = None,
        latitude: float | None = None,
        longitude: float | None = None,
    ) -> GeminiClassificationResponse:
        settings = get_settings()
        if not settings.gemini_api_key:
            return self._fallback_classification(description, mock=True, success=True)

        prompt = (
            "Classify the civic complaint. Return exactly one JSON object with exactly the "
            "required fields and no markdown. category must be exactly one of 'Road Damage', "
            "'Water Supply', 'Sanitation', 'Electricity', or 'Other Civic Issues'. "
            "suggested_department must be exactly one of 'Road Department', 'Water Department', "
            "'Sanitation Department', 'Electricity Department', or 'Central Review Cell'. "
            "Map each category to its corresponding department; map Other Civic Issues to "
            "Central Review Cell. priority must be exactly 'HIGH', 'MID', or 'LOW' in uppercase. "
            "safety_assessment must be an object with boolean fields injury_reported, "
            "life_threatening_risk, immediate_danger_indicated, needs_urgent_human_review, "
            "and string field safety_reason. Also return language, summary, priority_reason, "
            "missing_information (array of strings), and needs_review (boolean). Preserve the "
            "citizen's meaning, support English and Kannada, and do not claim injury or danger "
            "is confirmed. If uncertain, set needs_review true. "
            "Example: {\"language\":\"English\",\"summary\":\"Pothole reported.\","
            "\"category\":\"Road Damage\",\"suggested_department\":\"Road Department\","
            "\"priority\":\"MID\",\"priority_reason\":\"Reported damage requires review.\","
            "\"safety_assessment\":{\"injury_reported\":false,"
            "\"life_threatening_risk\":false,\"immediate_danger_indicated\":false,"
            "\"safety_reason\":\"No injury reported.\","
            "\"needs_urgent_human_review\":false},"
            "\"missing_information\":[],\"needs_review\":false}\n"
            "Complaint data: "
            + json.dumps(
                {
                    "description": description,
                    "image_description": image_description,
                    "duplicate_assessment": duplicate_assessment or {},
                    "location": {"latitude": latitude, "longitude": longitude},
                },
                ensure_ascii=False,
            )
        )
        response_text, error = await self._generate_json(prompt, settings)
        if response_text is None:
            return self._fallback_classification(
                description,
                mock=False,
                success=False,
                error=error or "All configured Gemini models failed.",
            )

        try:
            analysis = ComplaintAnalysis.model_validate(json.loads(response_text))
        except (json.JSONDecodeError, ValidationError) as exc:
            return self._fallback_classification(
                description,
                mock=False,
                success=False,
                error=f"Gemini classification response did not match the required schema: {exc}",
            )
        return GeminiClassificationResponse(success=True, complaint_analysis=analysis)

    async def _generate_json(self, contents: str | list, settings) -> tuple[str | None, str | None]:
        from google import genai

        models = list(dict.fromkeys([settings.gemini_model, *settings.gemini_fallback_models]))
        client = genai.Client(api_key=settings.gemini_api_key)
        last_error: str | None = None
        try:
            for model in models:
                for attempt in range(settings.gemini_retry_attempts):
                    try:
                        response = await client.aio.models.generate_content(
                            model=model,
                            contents=contents,
                            config=types.GenerateContentConfig(response_mime_type="application/json"),
                        )
                        if response.text:
                            return response.text, None
                        last_error = f"{model} returned an empty response."
                        break
                    except errors.ServerError as exc:
                        last_error = f"{model}: {exc}"
                        is_unavailable = exc.code == 503 and exc.status == "UNAVAILABLE"
                        if is_unavailable and attempt + 1 < settings.gemini_retry_attempts:
                            await asyncio.sleep(
                                settings.gemini_retry_backoff_seconds * (2**attempt)
                            )
                            continue
                        break
                    except errors.APIError as exc:
                        last_error = f"{model}: {exc}"
                        break
            return None, last_error
        finally:
            await client.aio.aclose()

    def _fallback_classification(
        self,
        description: str,
        mock: bool,
        success: bool,
        error: str | None = None,
    ) -> GeminiClassificationResponse:
        category = self._rule_category(description)
        danger = self._danger_text(description)
        return GeminiClassificationResponse(
            success=success,
            error=error,
            complaint_analysis=ComplaintAnalysis(
                summary=self._mock_summary(description),
                category=category,
                suggested_department=self._department_for_category(category),
                priority="HIGH" if danger else "MID" if self._issue_text(description) else "LOW",
                priority_reason=(
                    "Deterministic fallback based on complaint keywords."
                    if mock
                    else "Gemini classification is unavailable; manual review is required."
                ),
                safety_assessment=SafetyAssessment(
                    injury_reported=any(
                        word in description.lower() for word in ("injury", "injured", "hurt")
                    ),
                    life_threatening_risk=danger,
                    immediate_danger_indicated=danger,
                    safety_reason="Rule-based safety indicator only; not a confirmed diagnosis.",
                    needs_urgent_human_review=danger or not mock,
                ),
                missing_information=[] if mock else ["Gemini classification unavailable"],
                needs_review=True,
                mock=mock,
            ),
        )

    @staticmethod
    def _mock_summary(description: str) -> str:
        text = " ".join(description.split())
        return (text[:137] + "...") if len(text) > 140 else text

    @staticmethod
    def _danger_text(description: str) -> bool:
        lower = description.lower()
        return any(
            word in lower
            for word in (
                "injury", "injured", "death", "electric shock", "fire",
                "explosion", "flood", "life-threatening", "accident",
            )
        )

    @staticmethod
    def _issue_text(description: str) -> bool:
        return any(
            word in description.lower()
            for word in ("pothole", "road", "garbage", "water", "leak", "wire", "light")
        )

    @staticmethod
    def _rule_category(description: str) -> str:
        lower = description.lower()
        if any(word in lower for word in ("pothole", "road", "bridge", "footpath")):
            return "Road Damage"
        if any(word in lower for word in ("water", "pipeline", "drainage", "leak")):
            return "Water Supply"
        if any(word in lower for word in ("garbage", "waste", "bin", "sanitation")):
            return "Sanitation"
        if any(word in lower for word in ("electric", "wire", "streetlight", "power")):
            return "Electricity"
        return "Other Civic Issues"

    @staticmethod
    def _department_for_category(category: str) -> str:
        return {
            "Road Damage": "Road Department",
            "Water Supply": "Water Department",
            "Sanitation": "Sanitation Department",
            "Electricity": "Electricity Department",
            "Other Civic Issues": "Central Review Cell",
        }.get(category, "Central Review Cell")
