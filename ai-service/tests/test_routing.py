import pytest

from services.routing_service import RoutingService


@pytest.mark.asyncio
async def test_routing_unavailable_returns_pending(monkeypatch):
    class FailingClient:
        def __init__(self, *args, **kwargs): pass
        async def __aenter__(self): return self
        async def __aexit__(self, *args): pass
        async def post(self, *args, **kwargs):
            raise __import__("httpx").ConnectError("offline")

    monkeypatch.setattr("httpx.AsyncClient", FailingClient)
    result = await RoutingService().route({"complaint_id": "CIV-1"})
    assert result["status"] == "ROUTING_PENDING"
    assert result["routed"] is False


@pytest.mark.asyncio
async def test_high_risk_image_blocks_routing(monkeypatch):
    class UnexpectedClient:
        def __init__(self, *args, **kwargs):
            raise AssertionError("Blocked complaints must not be sent to the backend.")

    monkeypatch.setattr("services.routing_service.httpx.AsyncClient", UnexpectedClient)

    result = await RoutingService().route(
        {
            "complaint_id": "CIV-FAKE",
            "image_authenticity": {"risk_level": "HIGH_RISK"},
        }
    )

    assert result == {
        "routed": False,
        "status": "SUBMISSION_BLOCKED",
        "reason": "Image authenticity was classified as HIGH_RISK.",
    }
