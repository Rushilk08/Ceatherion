from typing import Any


def success(code: str, data: dict[str, Any]) -> dict[str, Any]:
    return {"success": True, "status": code, **data}


def failure(code: str, message: str, **details: Any) -> dict[str, Any]:
    return {
        "success": False,
        "error": {"code": code, "message": message, **details},
    }
