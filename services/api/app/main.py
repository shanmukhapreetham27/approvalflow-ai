from __future__ import annotations

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .models import AIAnalysis, DashboardMetrics, InternalRequest, RequestPayload, ReviewDecision
from .repository import RequestRepository
from .triage import run_triage


app = FastAPI(
    title="ApprovalFlow AI API",
    description="Internal operations triage service for approval workflows.",
    version="0.1.0",
)

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

repository = RequestRepository()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/requests", response_model=list[InternalRequest])
def list_requests() -> list[InternalRequest]:
    return repository.list_requests()


@app.get("/api/metrics", response_model=DashboardMetrics)
def get_metrics() -> DashboardMetrics:
    return repository.metrics()


@app.post("/api/requests/analyze", response_model=AIAnalysis)
def analyze_request(payload: RequestPayload) -> AIAnalysis:
    return run_triage(payload)


@app.post("/api/requests", response_model=InternalRequest)
def create_request(payload: RequestPayload) -> InternalRequest:
    return repository.create_request(payload)


@app.post("/api/requests/{request_id}/decision", response_model=InternalRequest)
def review_request(request_id: str, decision: ReviewDecision) -> InternalRequest:
    try:
        return repository.apply_decision(request_id, decision)
    except KeyError as error:
        raise HTTPException(status_code=404, detail="Request not found") from error

