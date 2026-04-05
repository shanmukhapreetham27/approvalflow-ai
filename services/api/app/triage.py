from __future__ import annotations

from .models import AIAnalysis, RequestCategory, RequestPayload


CATEGORY_RULES: list[tuple[RequestCategory, tuple[str, ...]]] = [
    (
        "access_request",
        ("access", "permission", "github", "slack", "notion", "workspace", "provision"),
    ),
    (
        "expense_reimbursement",
        ("expense", "receipt", "reimburse", "invoice", "refund", "meal", "dinner"),
    ),
    (
        "vendor_onboarding",
        ("vendor", "supplier", "security review", "nda", "questionnaire", "agency"),
    ),
    (
        "procurement",
        ("purchase", "buy", "procure", "license", "seat", "subscription"),
    ),
    (
        "travel_exception",
        ("travel", "flight", "hotel", "per diem", "offsite", "exception"),
    ),
]

ROUTE_MAP = {
    "access_request": ("IT Operations", "Identity and Access Manager"),
    "expense_reimbursement": ("Finance Operations", "Expense Reviewer"),
    "vendor_onboarding": ("Procurement + Security", "Vendor Risk Lead"),
    "procurement": ("Procurement", "Software Procurement Manager"),
    "travel_exception": ("Workplace Operations", "Travel Program Owner"),
    "general_operations": ("Corporate Operations", "Operations Lead"),
}

REQUIRED_FIELDS = {
    "access_request": ("manager_name", "target_systems"),
    "expense_reimbursement": ("amount_jpy", "attachment_names"),
    "vendor_onboarding": ("vendor_name", "amount_jpy", "attachment_names"),
    "procurement": ("amount_jpy", "vendor_name", "manager_name"),
    "travel_exception": ("amount_jpy", "due_date", "manager_name"),
    "general_operations": ("manager_name",),
}


def classify_request(payload: RequestPayload) -> tuple[RequestCategory, float]:
    haystack = f"{payload.title} {payload.request_text}".lower()
    for category, keywords in CATEGORY_RULES:
        matches = sum(1 for keyword in keywords if keyword in haystack)
        if matches:
            confidence = min(0.52 + matches * 0.11, 0.96)
            return category, round(confidence, 2)
    return "general_operations", 0.48


def infer_priority(payload: RequestPayload, category: RequestCategory) -> str:
    haystack = f"{payload.title} {payload.request_text}".lower()
    if any(token in haystack for token in ("urgent", "asap", "today", "blocking", "time-sensitive")):
        return "high"
    if payload.amount_jpy and payload.amount_jpy >= 250000:
        return "high"
    if category in {"vendor_onboarding", "procurement"}:
        return "medium"
    return "medium" if payload.due_date else "low"


def detect_missing_fields(payload: RequestPayload, category: RequestCategory) -> list[str]:
    missing: list[str] = []
    for field_name in REQUIRED_FIELDS[category]:
        value = getattr(payload, field_name)
        if value is None or value == "" or value == []:
            missing.append(field_name)
    return missing


def build_follow_up_questions(category: RequestCategory, missing_fields: list[str]) -> list[str]:
    questions_by_field = {
        "manager_name": "Who is the approving manager for this request?",
        "target_systems": "Which tools or systems should be provisioned?",
        "amount_jpy": "What is the expected amount in JPY?",
        "attachment_names": "Can you attach the required receipt, quote, or intake document?",
        "vendor_name": "Which vendor should this request be associated with?",
        "due_date": "What is the requested deadline or event date?",
    }
    questions = [questions_by_field[field_name] for field_name in missing_fields if field_name in questions_by_field]
    if category == "vendor_onboarding":
        questions.append("Has the vendor already completed a security questionnaire?")
    return questions


def build_risk_flags(payload: RequestPayload, category: RequestCategory, missing_fields: list[str]) -> list[str]:
    flags: list[str] = []
    if payload.amount_jpy and payload.amount_jpy >= 500000:
        flags.append("High-value request above standard fast-lane threshold")
    if category == "vendor_onboarding":
        flags.append("Vendor onboarding requires finance and security review")
    if category == "access_request" and not payload.manager_name:
        flags.append("Access request is missing manager approval context")
    if missing_fields:
        flags.append("Human reviewer should wait for missing details before approval")
    return flags


def build_summary(payload: RequestPayload, category: RequestCategory, route_team: str, priority: str, missing_fields: list[str]) -> str:
    base_summary = (
        f"{payload.requester_name} from {payload.department} submitted a {category.replace('_', ' ')} "
        f"request that should route to {route_team}. Current priority is {priority}."
    )
    if missing_fields:
        missing_label = ", ".join(field.replace("_", " ") for field in missing_fields)
        return f"{base_summary} The request still needs: {missing_label}."
    return f"{base_summary} The request contains enough context for reviewer triage."


def run_triage(payload: RequestPayload) -> AIAnalysis:
    category, confidence_score = classify_request(payload)
    route_team, suggested_approver = ROUTE_MAP[category]
    priority = infer_priority(payload, category)
    missing_fields = detect_missing_fields(payload, category)
    follow_up_questions = build_follow_up_questions(category, missing_fields)
    risk_flags = build_risk_flags(payload, category, missing_fields)
    summary = build_summary(payload, category, route_team, priority, missing_fields)

    return AIAnalysis(
        category=category,
        route_team=route_team,
        suggested_approver=suggested_approver,
        priority=priority,
        confidence_score=confidence_score,
        missing_fields=missing_fields,
        follow_up_questions=follow_up_questions,
        risk_flags=risk_flags,
        summary=summary,
    )

