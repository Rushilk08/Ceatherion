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
