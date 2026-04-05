from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from .models import DashboardMetrics, InternalRequest, RequestPayload, ReviewDecision
from .triage import run_triage


def _seed_path() -> Path:
    current = Path(__file__).resolve()
    for parent in current.parents:
        candidate = parent / "data" / "sample_requests.json"
        if candidate.exists():
            return candidate
    return current.parent / "data" / "sample_requests.json"


def _load_seed_requests() -> list[RequestPayload]:
    path = _seed_path()
    if not path.exists():
        return []

    raw_items = json.loads(path.read_text(encoding="utf-8"))
    return [RequestPayload.model_validate(item) for item in raw_items]


def _now() -> datetime:
    return datetime.now(timezone.utc)


class RequestRepository:
    def __init__(self) -> None:
        self._requests: dict[str, InternalRequest] = {}
        for payload in _load_seed_requests():
            self.create_request(payload)

    def list_requests(self) -> list[InternalRequest]:
        return sorted(self._requests.values(), key=lambda item: item.created_at, reverse=True)

    def get_request(self, request_id: str) -> InternalRequest:
        return self._requests[request_id]

    def create_request(self, payload: RequestPayload) -> InternalRequest:
        analysis = run_triage(payload)
        status = "awaiting_more_info" if analysis.missing_fields else "ready_for_review"
        request = InternalRequest(
            id=f"req_{uuid4().hex[:10]}",
            created_at=_now(),
            status=status,
            analysis=analysis,
            **payload.model_dump(),
        )
        self._requests[request.id] = request
        return request

    def apply_decision(self, request_id: str, decision: ReviewDecision) -> InternalRequest:
        current = self.get_request(request_id)
        updated = current.model_copy(
            update={
                "status": decision.decision,
                "reviewer_note": f"{decision.reviewed_by}: {decision.reviewer_note or 'No reviewer note provided.'}",
            }
        )
        self._requests[request_id] = updated
        return updated

    def metrics(self) -> DashboardMetrics:
        requests = self.list_requests()
        return DashboardMetrics(
            total_requests=len(requests),
            ready_for_review=sum(1 for request in requests if request.status == "ready_for_review"),
            awaiting_more_info=sum(1 for request in requests if request.status == "awaiting_more_info"),
            high_priority=sum(1 for request in requests if request.analysis.priority == "high"),
        )
