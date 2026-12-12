import asyncio
import uuid

import httpx

from config.settings import get_settings


class RoutingService:
    async def route(self, payload: dict) -> dict:
        image_authenticity = payload.get("image_authenticity")
        if (
            isinstance(image_authenticity, dict)
            and image_authenticity.get("risk_level") == "HIGH_RISK"
        ):
            return {
                "routed": False,
                "status": "SUBMISSION_BLOCKED",
                "reason": "Image authenticity was classified as HIGH_RISK.",
            }

        settings = get_settings()
        url = settings.main_backend_url.rstrip("/") + settings.main_backend_ai_endpoint
        headers = {"Idempotency-Key": f"civicai-{payload['complaint_id']}-{uuid.uuid4()}"}
        timeout = httpx.Timeout(settings.route_timeout_seconds)
        for attempt in range(settings.route_retries + 1):
            try:
                async with httpx.AsyncClient(timeout=timeout) as client:
                    response = await client.post(url, json=payload, headers=headers)
                if 200 <= response.status_code < 300:
                    return {"routed": True, "status": "ROUTED", "receiver_status": response.status_code, "response": response.json() if response.content else {}}
                if attempt < settings.route_retries:
                    await asyncio.sleep(0.25 * (attempt + 1))
                    continue
                return {"routed": False, "status": "ROUTING_PENDING", "receiver_status": response.status_code, "response": response.text[:500]}
            except (httpx.TimeoutException, httpx.ConnectError, httpx.RequestError):
                if attempt < settings.route_retries:
                    await asyncio.sleep(0.25 * (attempt + 1))
                    continue
        return {"routed": False, "status": "ROUTING_PENDING", "receiver_status": None, "response": {}}
