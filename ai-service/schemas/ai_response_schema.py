from typing import Literal

from pydantic import BaseModel, Field


Category = Literal["Road Damage", "Water Supply", "Sanitation", "Electricity", "Other Civic Issues"]
Department = Literal["Road Department", "Water Department", "Sanitation Department", "Electricity Department", "Central Review Cell"]
Priority = Literal["HIGH", "MID", "LOW"]


class ImageAnalysis(BaseModel):
    detected_objects: list[str] = Field(default_factory=list)
    visual_issue: str = "Unable to identify a visible civic issue."
    issue_category: str = "Other Civic Issues"
    description: str = "No reliable image description is available."
    severity_indicators: list[str] = Field(default_factory=list)
    image_relevant: bool = False
    description_consistent: bool = False
    authenticity_risk: Literal["LOW_RISK", "REVIEW_REQUIRED", "HIGH_RISK", "UNKNOWN"] = "UNKNOWN"
    needs_human_review: bool = True
    limitations: list[str] = Field(default_factory=list)
    mock: bool = False


class GeminiResponse(BaseModel):
    success: bool
    image_analysis: ImageAnalysis


class SafetyAssessment(BaseModel):
    injury_reported: bool = False
    life_threatening_risk: bool = False
    immediate_danger_indicated: bool = False
    safety_reason: str = "No credible immediate danger was identified."
    needs_urgent_human_review: bool = False


class ComplaintAnalysis(BaseModel):
    language: str = "English"
    summary: str
    category: Category
    suggested_department: Department
    priority: Priority
    priority_reason: str
    safety_assessment: SafetyAssessment = Field(default_factory=SafetyAssessment)
    missing_information: list[str] = Field(default_factory=list)
    needs_review: bool = False
    mock: bool = False


class GeminiClassificationResponse(BaseModel):
    success: bool
    complaint_analysis: ComplaintAnalysis
    error: str | None = None
