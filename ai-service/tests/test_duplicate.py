from datetime import datetime, timezone

from services.duplicate_detection import DuplicateDetectionService


def test_same_sha256_is_duplicate():
    service = DuplicateDetectionService()
    result = service.check(
        "CIV-1", "abc", "0000000000000000", 12.2958, 76.6394,
        datetime.now(timezone.utc), "Road Damage", "Large pothole", ""
    )
    assert result.is_possible_duplicate is False
    result = service.check(
        "CIV-2", "abc", "0000000000000000", 12.2959, 76.6395,
        datetime.now(timezone.utc), "Road Damage", "Same pothole", ""
    )
    assert result.is_possible_duplicate is True
    assert result.match_type == "LIKELY_SAME_INCIDENT"


def test_different_location_is_not_duplicate():
    service = DuplicateDetectionService()
    result = service.check(
        "CIV-3", "one", "0000000000000000", 12.2958, 76.6394,
        datetime.now(timezone.utc), "Road Damage", "Pothole", "",
        [{"complaint_id": "CIV-4", "sha256": "two", "phash": "ffffffffffffffff", "latitude": 28.6139, "longitude": 77.2090, "category": "Road Damage", "description": "Pothole", "timestamp": datetime.now(timezone.utc).isoformat()}]
    )
    assert result.is_possible_duplicate is False
