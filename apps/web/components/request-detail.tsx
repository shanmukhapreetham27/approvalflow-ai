"use client";

import { useEffect, useState } from "react";

import { InternalRequest } from "@/lib/types";

type RequestDetailProps = {
  request: InternalRequest | null;
  isBusy: boolean;
  onDecision: (
    requestId: string,
    decision: "approved" | "awaiting_more_info" | "rejected",
    note: string
  ) => Promise<void>;
};

export function RequestDetail({ request, isBusy, onDecision }: RequestDetailProps) {
  const [note, setNote] = useState("");

  useEffect(() => {
    setNote("");
  }, [request?.id]);

  if (!request) {
    return (
      <section className="panel detail-panel empty-state">
        <p className="eyebrow">Reviewer Workspace</p>
        <h2>Select a request</h2>
        <p>Choose an item from the queue to inspect the AI summary, risk flags, and reviewer actions.</p>
      </section>
    );
  }

  const handleDecision = async (decision: "approved" | "awaiting_more_info" | "rejected") => {
    await onDecision(request.id, decision, note);
  };

  return (
    <section className="panel detail-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Reviewer Workspace</p>
          <h2>{request.title}</h2>
        </div>
        <span className={`pill priority-${request.analysis.priority}`}>{request.analysis.priority}</span>
      </div>

      <div className="detail-grid">
        <article className="detail-block">
          <h3>Request context</h3>
          <p>{request.request_text}</p>
          <ul className="key-value-list">
            <li>
              <span>Requester</span>
              <strong>{request.requester_name}</strong>
            </li>
            <li>
              <span>Department</span>
              <strong>{request.department}</strong>
            </li>
            <li>
              <span>Manager</span>
              <strong>{request.manager_name ?? "Missing"}</strong>
            </li>
            <li>
              <span>Amount</span>
              <strong>{request.amount_jpy ? `JPY ${request.amount_jpy.toLocaleString()}` : "N/A"}</strong>
            </li>
          </ul>
        </article>

        <article className="detail-block">
          <h3>AI recommendation</h3>
          <p>{request.analysis.summary}</p>
          <ul className="key-value-list">
            <li>
              <span>Route team</span>
              <strong>{request.analysis.route_team}</strong>
            </li>
            <li>
              <span>Suggested approver</span>
              <strong>{request.analysis.suggested_approver}</strong>
            </li>
            <li>
              <span>Confidence</span>
              <strong>{Math.round(request.analysis.confidence_score * 100)}%</strong>
            </li>
            <li>
              <span>Status</span>
              <strong>{request.status.replaceAll("_", " ")}</strong>
            </li>
          </ul>
        </article>
      </div>

      <div className="detail-grid">
        <article className="detail-block">
          <h3>Missing information</h3>
          <ul className="tag-list">
            {request.analysis.missing_fields.length ? (
              request.analysis.missing_fields.map((field) => (
                <li key={field} className="tag warning">
                  {field.replaceAll("_", " ")}
                </li>
              ))
            ) : (
              <li className="tag success">Ready for review</li>
            )}
          </ul>
          <h4>Follow-up prompts</h4>
          <ul className="plain-list stacked-list">
            {request.analysis.follow_up_questions.length ? (
              request.analysis.follow_up_questions.map((question) => (
                <li key={question}>{question}</li>
              ))
            ) : (
              <li>No follow-up questions generated.</li>
            )}
          </ul>
        </article>

        <article className="detail-block">
          <h3>Risk flags</h3>
          <ul className="plain-list stacked-list">
            {request.analysis.risk_flags.length ? (
              request.analysis.risk_flags.map((flag) => <li key={flag}>{flag}</li>)
            ) : (
              <li>No major flags identified by the triage engine.</li>
            )}
          </ul>

          <label className="review-note">
            Reviewer note
            <textarea
              rows={4}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Add review rationale, follow-up context, or approval notes."
            />
          </label>

          <div className="form-actions">
            <button
              type="button"
              className="button"
              disabled={isBusy}
              onClick={() => void handleDecision("approved")}
            >
              Approve
            </button>
            <button
              type="button"
              className="button button-secondary"
              disabled={isBusy}
              onClick={() => void handleDecision("awaiting_more_info")}
            >
              Request info
            </button>
            <button
              type="button"
              className="button button-ghost"
              disabled={isBusy}
              onClick={() => void handleDecision("rejected")}
            >
              Reject
            </button>
          </div>

          {request.reviewer_note ? (
            <p className="review-history">Latest reviewer note: {request.reviewer_note}</p>
          ) : null}
        </article>
      </div>
    </section>
  );
}
