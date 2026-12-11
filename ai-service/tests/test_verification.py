from services.verification_engine import VerificationEngine


def test_correct_department_is_verified():
    result = VerificationEngine().verify(
        "Road Damage", "Road Department", 12.29, 76.63,
        {}, True, True, "LOW_RISK",
        {"needs_urgent_human_review": False}, "MID", False
    )
    assert result.verification_status == "VERIFIED"
    assert result.department_verified is True


def test_wrong_department_requires_review():
    result = VerificationEngine().verify(
        "Road Damage", "Water Department", 12.29, 76.63,
        {}, True, True, "LOW_RISK",
        {}, "MID", False
    )
    assert result.verification_status == "REVIEW_REQUIRED"
    assert result.final_department == "Central Review Cell"
    assert "does not match" in result.reasons[0]
