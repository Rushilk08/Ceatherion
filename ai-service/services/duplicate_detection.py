from datetime import datetime, timezone
from imagehash import hex_to_hash

from config.settings import get_settings
from schemas.verification_schema import DuplicateAssessment
from utils.geo_utils import haversine_meters


class DuplicateDetectionService:
    def __init__(self) -> None:
        self._recorded: dict[str, dict] = {}

    def check(
        self,
        complaint_id: str,
        sha256: str,
        phash: str,
        latitude: float | None,
        longitude: float | None,
        timestamp: datetime | None,
        category: str,
        description: str,
        image_description: str,
        existing_complaints: list[dict] | None = None,
    ) -> DuplicateAssessment:
        settings = get_settings()
        records = list(self._recorded.values()) + (existing_complaints or [])
        current = datetime.now(timezone.utc)
        if timestamp:
            if timestamp.tzinfo is None:
                timestamp = timestamp.replace(tzinfo=timezone.utc)
        for record in records:
            prior_id = record.get("complaint_id") or record.get("id")
            if prior_id == complaint_id:
                continue
            if record.get("sha256") == sha256:
                return DuplicateAssessment(
                    is_possible_duplicate=True,
                    match_type="LIKELY_SAME_INCIDENT",
                    matched_complaint_id=str(prior_id),
                    shared_incident_id=f"INC-{prior_id}",
                    matching_reasons=["Identical SHA-256 image hash"],
                    requires_review=True,
                )
            if record.get("phash"):
                try:
                    distance = hex_to_hash(phash) - hex_to_hash(record["phash"])
                    if distance <= settings.p_hash_high_similarity:
                        return DuplicateAssessment(
                            is_possible_duplicate=True,
                            match_type="LIKELY_SAME_INCIDENT",
                            matched_complaint_id=str(prior_id),
                            shared_incident_id=f"INC-{prior_id}",
                            matching_reasons=[f"Highly similar perceptual image (Hamming distance {distance})"],
                            requires_review=True,
                        )
                    if distance <= settings.p_hash_review_threshold:
                        return DuplicateAssessment(
                            is_possible_duplicate=True,
                            match_type="POSSIBLE_DUPLICATE",
                            matched_complaint_id=str(prior_id),
                            matching_reasons=[f"Perceptual image similarity needs review (Hamming distance {distance})"],
                            requires_review=True,
                        )
                except (ValueError, TypeError):
                    pass

            reasons = []
            if latitude is not None and longitude is not None and record.get("latitude") is not None and record.get("longitude") is not None:
                distance = haversine_meters(latitude, longitude, float(record["latitude"]), float(record["longitude"]))
                if distance <= settings.duplicate_distance_meters:
                    reasons.append("Nearby GPS coordinates")
            if record.get("category") and record["category"] == category:
                reasons.append("Same complaint category")
            prior_text = f"{record.get('description', '')} {record.get('image_description', '')}".lower()
            current_text = f"{description} {image_description}".lower()
            words = set(part for part in current_text.split() if len(part) > 4)
            overlap = words.intersection(set(part for part in prior_text.split() if len(part) > 4))
            if len(overlap) >= 2:
                reasons.append("Similar descriptions")
            if timestamp and record.get("timestamp"):
                try:
                    prior_time = datetime.fromisoformat(str(record["timestamp"]).replace("Z", "+00:00"))
                    if prior_time.tzinfo is None:
                        prior_time = prior_time.replace(tzinfo=timezone.utc)
                    hours = abs((timestamp - prior_time).total_seconds()) / 3600
                    if hours <= settings.duplicate_time_window_hours:
                        reasons.append("Similar incident time")
                except (TypeError, ValueError):
                    pass
            if len(reasons) >= 3:
                return DuplicateAssessment(
                    is_possible_duplicate=True,
                    match_type="LIKELY_SAME_INCIDENT",
                    matched_complaint_id=str(prior_id),
                    shared_incident_id=f"INC-{prior_id}",
                    matching_reasons=reasons,
                    requires_review=True,
                )
        self._recorded[complaint_id] = {
            "complaint_id": complaint_id,
            "sha256": sha256,
            "phash": phash,
            "latitude": latitude,
            "longitude": longitude,
            "timestamp": timestamp.isoformat() if timestamp else current.isoformat(),
            "category": category,
            "description": description,
            "image_description": image_description,
        }
        return DuplicateAssessment()
