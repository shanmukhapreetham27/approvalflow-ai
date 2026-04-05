from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


RequestStatus = Literal[
    "ready_for_review",
    "awaiting_more_info",
    "approved",
    "rejected",
]

PriorityLevel = Literal["low", "medium", "high"]
RequestCategory = Literal[
    "access_request",
    "expense_reimbursement",
    "vendor_onboarding",
    "procurement",
    "travel_exception",
    "general_operations",
]


class RequestPayload(BaseModel):
    title: str = Field(..., min_length=5)
    requester_name: str = Field(..., min_length=2)
    requester_email: str = Field(..., min_length=5)
    department: str = Field(..., min_length=2)
    request_text: str = Field(..., min_length=15)
    manager_name: str | None = None
    amount_jpy: int | None = None
    due_date: str | None = None
    target_systems: list[str] = Field(default_factory=list)
    vendor_name: str | None = None
    attachment_names: list[str] = Field(default_factory=list)


class AIAnalysis(BaseModel):
    category: RequestCategory
    route_team: str
    suggested_approver: str
    priority: PriorityLevel
    confidence_score: float
    missing_fields: list[str] = Field(default_factory=list)
    follow_up_questions: list[str] = Field(default_factory=list)
    risk_flags: list[str] = Field(default_factory=list)
    summary: str


class InternalRequest(RequestPayload):
    id: str
    created_at: datetime
    status: RequestStatus
    analysis: AIAnalysis
    reviewer_note: str | None = None


class ReviewDecision(BaseModel):
    decision: Literal["approved", "awaiting_more_info", "rejected"]
    reviewed_by: str = Field(..., min_length=2)
    reviewer_note: str | None = None


class DashboardMetrics(BaseModel):
    total_requests: int
    ready_for_review: int
    awaiting_more_info: int
    high_priority: int

