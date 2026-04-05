from app.models import RequestPayload
from app.triage import run_triage


def test_access_request_triage_flags_missing_manager() -> None:
    payload = RequestPayload(
        title="Need Slack access for contractor",
        requester_name="Yuki",
        requester_email="yuki@company.internal",
        department="Operations",
        request_text="Please provision Slack access for a contractor who starts tomorrow.",
        target_systems=["Slack"],
    )

    analysis = run_triage(payload)

    assert analysis.category == "access_request"
    assert "manager_name" in analysis.missing_fields
    assert analysis.route_team == "IT Operations"


def test_vendor_request_routes_to_procurement_and_security() -> None:
    payload = RequestPayload(
        title="Vendor onboarding for translation agency",
        requester_name="Rina",
        requester_email="rina@company.internal",
        department="Marketing",
        request_text="We need to onboard a new translation agency and complete security review.",
        manager_name="Daisuke",
        amount_jpy=350000,
        vendor_name="LinguaPro",
        attachment_names=["intake.pdf"],
    )

    analysis = run_triage(payload)

    assert analysis.category == "vendor_onboarding"
    assert analysis.route_team == "Procurement + Security"
    assert analysis.priority == "high"
