from config.settings import get_settings
from schemas.verification_schema import VerificationResult


CATEGORY_DEPARTMENT = {
    "Road Damage": "Road Department",
    "Water Supply": "Water Department",
    "Sanitation": "Sanitation Department",
    "Electricity": "Electricity Department",
    "Other Civic Issues": "Central Review Cell",
}


class VerificationEngine:
    def verify(
        self,
        category: str,
        suggested_department: str,
        latitude: float | None,
        longitude: float | None,
        duplicate: dict,
        image_relevant: bool,
        description_consistent: bool,
        authenticity_risk: str,
        safety: dict,
        priority: str,
        needs_review: bool,
    ) -> VerificationResult:
        reasons = []
        if category not in CATEGORY_DEPARTMENT:
            reasons.append("Complaint category is not approved.")
        expected_department = CATEGORY_DEPARTMENT.get(category)
        department_verified = suggested_department == expected_department
        if not department_verified:
            reasons.append("Suggested department does not match the approved category mapping.")

        jurisdiction_available = False
        settings = get_settings()
        if settings.jurisdiction_bounds:
            jurisdiction_available = True
            if latitude is None or longitude is None:
                reasons.append("Location is unavailable for jurisdiction verification.")
            else:
                inside = False
                for name, bounds in settings.jurisdiction_bounds.items():
                    if (
                        bounds.get("min_lat", -90) <= latitude <= bounds.get("max_lat", 90)
                        and bounds.get("min_lon", -180) <= longitude <= bounds.get("max_lon", 180)
                    ):
                        inside = True
                        break
                if not inside:
                    reasons.append("Location falls outside configured department jurisdiction.")
        elif latitude is None or longitude is None:
            reasons.append("Location is unavailable.")

        duplicate_review = bool(duplicate.get("is_possible_duplicate") or duplicate.get("requires_review") or duplicate.get("unavailable"))
        image_review = not image_relevant or not description_consistent or authenticity_risk in {"REVIEW_REQUIRED", "HIGH_RISK", "UNKNOWN"}
        if not image_relevant:
            reasons.append("Submitted image is not relevant to the complaint.")
        if not description_consistent:
            reasons.append("Image and complaint description are inconsistent.")
        if authenticity_risk in {"REVIEW_REQUIRED", "HIGH_RISK", "UNKNOWN"}:
            reasons.append("Image authenticity requires human review.")

        safety_review = bool(
            safety.get("injury_reported")
            or safety.get("life_threatening_risk")
            or safety.get("immediate_danger_indicated")
            or safety.get("needs_urgent_human_review")
        )
        if safety_review and priority != "HIGH":
            reasons.append("Priority is inconsistent with the safety assessment.")

        priority_verified = priority in {"HIGH", "MID", "LOW"} and not (safety_review and priority != "HIGH")
        final_department = suggested_department if department_verified else "Central Review Cell"
        review_required = bool(reasons or duplicate_review or image_review or safety_review or needs_review)
        return VerificationResult(
            verification_status="REVIEW_REQUIRED" if review_required else "VERIFIED",
            department_verified=department_verified,
            priority_verified=priority_verified,
            duplicate_review_required=duplicate_review,
            image_review_required=image_review,
            safety_review_required=safety_review,
            final_department=final_department,
            reasons=reasons,
        )
