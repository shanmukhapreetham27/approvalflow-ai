"use client";

import { FormEvent, useState } from "react";

import { AIAnalysis, RequestPayload } from "@/lib/types";

type RequestFormProps = {
  isBusy: boolean;
  analysisPreview: AIAnalysis | null;
  onPreview: (payload: RequestPayload) => Promise<void>;
  onSubmit: (payload: RequestPayload) => Promise<void>;
};

const emptyForm: RequestPayload = {
  title: "",
  requester_name: "",
  requester_email: "",
  department: "",
  request_text: "",
  manager_name: null,
  amount_jpy: null,
  due_date: null,
  target_systems: [],
  vendor_name: null,
  attachment_names: []
};

const splitCsv = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export function RequestForm({ isBusy, analysisPreview, onPreview, onSubmit }: RequestFormProps) {
  const [form, setForm] = useState<RequestPayload>(emptyForm);

  const buildPayload = (current: RequestPayload): RequestPayload => ({
    ...current,
    manager_name: current.manager_name || null,
    vendor_name: current.vendor_name || null
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = buildPayload(form);
    await onSubmit(payload);
    setForm(emptyForm);
  };

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Employee Intake</p>
          <h2>Submit a request with AI pre-checks</h2>
        </div>
        <span className="chip chip-accent">Live preview before submit</span>
      </div>

      <form className="request-form" onSubmit={(event) => void handleSubmit(event)}>
        <label>
          Request title
          <input
            required
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            placeholder="Example: Need GitHub and Terraform Cloud access"
          />
        </label>

        <div className="form-grid">
          <label>
            Requester
            <input
              required
              value={form.requester_name}
              onChange={(event) =>
                setForm((current) => ({ ...current, requester_name: event.target.value }))
              }
              placeholder="Ami Sato"
            />
          </label>

          <label>
            Email
            <input
              required
              type="email"
              value={form.requester_email}
              onChange={(event) =>
                setForm((current) => ({ ...current, requester_email: event.target.value }))
              }
              placeholder="ami.sato@company.internal"
            />
          </label>
        </div>

        <div className="form-grid">
          <label>
            Department
            <input
              required
              value={form.department}
              onChange={(event) => setForm((current) => ({ ...current, department: event.target.value }))}
              placeholder="Platform Engineering"
            />
          </label>

          <label>
            Manager
            <input
              value={form.manager_name ?? ""}
              onChange={(event) =>
                setForm((current) => ({ ...current, manager_name: event.target.value }))
              }
              placeholder="Kenji Watanabe"
            />
          </label>
        </div>

        <label>
          Business context
          <textarea
            required
            rows={5}
            value={form.request_text}
            onChange={(event) => setForm((current) => ({ ...current, request_text: event.target.value }))}
            placeholder="Describe what is needed, why, and what is blocking progress."
          />
        </label>

        <div className="form-grid">
          <label>
            Amount (JPY)
            <input
              type="number"
              value={form.amount_jpy ?? ""}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  amount_jpy: event.target.value ? Number(event.target.value) : null
                }))
              }
              placeholder="540000"
            />
          </label>

          <label>
            Due date
            <input
              type="date"
              value={form.due_date ?? ""}
              onChange={(event) =>
                setForm((current) => ({ ...current, due_date: event.target.value || null }))
              }
            />
          </label>
        </div>

        <div className="form-grid">
          <label>
            Systems (comma separated)
            <input
              value={form.target_systems.join(", ")}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  target_systems: splitCsv(event.target.value)
                }))
              }
              placeholder="GitHub, Terraform Cloud"
            />
          </label>

          <label>
            Vendor
            <input
              value={form.vendor_name ?? ""}
              onChange={(event) =>
                setForm((current) => ({ ...current, vendor_name: event.target.value || null }))
              }
              placeholder="Figma"
            />
          </label>
        </div>

        <label>
          Attachments (comma separated)
          <input
            value={form.attachment_names.join(", ")}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                attachment_names: splitCsv(event.target.value)
              }))
            }
            placeholder="budget-approval.pdf, receipt.jpg"
          />
        </label>

        <div className="form-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={() => void onPreview(buildPayload(form))}
            disabled={isBusy}
          >
            Preview AI triage
          </button>
          <button
            type="submit"
            className="button"
            disabled={isBusy}
          >
            Create request
          </button>
        </div>
      </form>

      {analysisPreview ? (
        <div className="preview-card">
          <div className="preview-header">
            <h3>AI triage preview</h3>
            <span className={`pill priority-${analysisPreview.priority}`}>
              {analysisPreview.priority}
            </span>
          </div>
          <p>{analysisPreview.summary}</p>
          <div className="preview-grid">
            <div>
              <span className="meta-label">Category</span>
              <strong>{analysisPreview.category.replaceAll("_", " ")}</strong>
            </div>
            <div>
              <span className="meta-label">Route</span>
              <strong>{analysisPreview.route_team}</strong>
            </div>
            <div>
              <span className="meta-label">Approver</span>
              <strong>{analysisPreview.suggested_approver}</strong>
            </div>
            <div>
              <span className="meta-label">Confidence</span>
              <strong>{Math.round(analysisPreview.confidence_score * 100)}%</strong>
            </div>
          </div>
          <ul className="tag-list">
            {analysisPreview.missing_fields.map((field) => (
              <li key={field} className="tag warning">
                Missing: {field.replaceAll("_", " ")}
              </li>
            ))}
            {analysisPreview.risk_flags.map((flag) => (
              <li key={flag} className="tag">{flag}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
