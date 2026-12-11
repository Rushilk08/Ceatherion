from schemas.ai_response_schema import SafetyAssessment
from schemas.verification_schema import PriorityResult


class PriorityEngine:
    def calculate(
        self,
        category: str,
        ai_priority: str,
        safety: SafetyAssessment,
        severity: str = "",
        affected_people: str = "",
        duration: str = "",
        infrastructure_impact: str = "",
    ) -> PriorityResult:
        score = 0
        text = " ".join([severity, affected_people, duration, infrastructure_impact]).lower()

        if safety.life_threatening_risk or safety.immediate_danger_indicated or safety.injury_reported:
            score += 40
        else:
            score += 10
        if any(word in text for word in ("serious", "major", "severe", "dangerous", "large")):
            score += 25
        elif any(word in text for word in ("moderate", "localized", "accumulation")):
            score += 15
        else:
            score += 5
        if any(word in text for word in ("many", "crowd", "hundreds", "thousands", "public")):
            score += 15
        elif any(word in text for word in ("people", "residents", "traffic")):
            score += 8
        if any(word in text for word in ("week", "month", "ongoing", "persistent", "days")):
            score += 10
        elif any(word in text for word in ("hour", "today")):
            score += 5
        if category in {"Road Damage", "Electricity", "Water Supply"}:
            score += 8
        else:
            score += 5

        if ai_priority == "HIGH":
            score = min(score + 10, 100)
        elif ai_priority == "MID":
            score = min(score + 5, 100)

        credible_safety_risk = bool(
            safety.life_threatening_risk
            or safety.immediate_danger_indicated
            or safety.injury_reported
        )
        override = credible_safety_risk
        mid_priority_escalation = ai_priority == "MID"
        priority = (
            "HIGH"
            if override or mid_priority_escalation or score >= 80
            else "MID"
            if score >= 40
            else "LOW"
        )
        if override:
            reason = "Possible immediate public safety risk."
        elif mid_priority_escalation:
            reason = "MID AI recommendation is escalated to HIGH by priority policy."
        else:
            reason = f"Independent score-based priority: {score}/100."
        return PriorityResult(
            priority=priority,
            priority_score=100 if override and score < 80 else score,
            safety_override=override,
            reason=reason,
            urgent_human_review=override or safety.needs_urgent_human_review,
        )
