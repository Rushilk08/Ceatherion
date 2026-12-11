from typing import Literal, Optional

from pydantic import BaseModel, Field


class DuplicateAssessment(BaseModel):
    is_possible_duplicate: bool = False
    match_type: Literal["NOT_DUPLICATE", "POSSIBLE_DUPLICATE", "LIKELY_SAME_INCIDENT"] = "NOT_DUPLICATE"
    matched_complaint_id: Optional[str] = None
    shared_incident_id: Optional[str] = None
    matching_reasons: list[str] = Field(default_factory=list)
    requires_review: bool = False
    unavailable: bool = False


class AuthenticityAssessment(BaseModel):
    risk_level: Literal["LOW_RISK", "REVIEW_REQUIRED", "HIGH_RISK", "UNKNOWN"] = "UNKNOWN"
    metadata_available: bool = False
    visual_anomalies: list[str] = Field(default_factory=list)
    possible_synthetic_content: str = "Inconclusive"
    human_review_required: bool = True
    explanation: str = "Insufficient evidence to establish image authenticity."


class PriorityResult(BaseModel):
    priority: Literal["HIGH", "MID", "LOW"]
    priority_score: int = Field(ge=0, le=100)
    safety_override: bool = False
    reason: str
    urgent_human_review: bool = False


class VerificationResult(BaseModel):
    verification_status: Literal["VERIFIED", "REVIEW_REQUIRED"]
    department_verified: bool
    priority_verified: bool
    duplicate_review_required: bool
    image_review_required: bool
    safety_review_required: bool
    final_department: str
    reasons: list[str] = Field(default_factory=list)
