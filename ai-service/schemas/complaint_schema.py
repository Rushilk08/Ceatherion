from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class ComplaintInput(BaseModel):
    complaint_id: str
    description: str = Field(min_length=1)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    timestamp: Optional[datetime] = None
    image_source: Optional[str] = None
    existing_complaints: list[dict] = Field(default_factory=list)
