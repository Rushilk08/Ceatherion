from schemas.ai_response_schema import SafetyAssessment
from services.priority_engine import PriorityEngine


def test_safety_override_is_high():
    result = PriorityEngine().calculate(
        "Electricity",
        "LOW",
        SafetyAssessment(immediate_danger_indicated=True, needs_urgent_human_review=True),
        severity="Exposed electrical wires",
    )
    assert result.priority == "HIGH"
    assert result.safety_override is True


def test_minor_issue_is_low():
    result = PriorityEngine().calculate(
        "Road Damage", "LOW",
        SafetyAssessment(),
        severity="Minor cosmetic damage",
    )
    assert result.priority == "LOW"


def test_mid_ai_priority_is_escalated_to_high_without_safety_override():
    result = PriorityEngine().calculate(
        "Other Civic Issues",
        "MID",
        SafetyAssessment(),
        severity="Minor cosmetic issue",
    )

    assert result.priority == "HIGH"
    assert result.priority_score < 80
    assert result.safety_override is False
    assert "MID AI recommendation" in result.reason
