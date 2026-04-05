# ApprovalFlow AI Architecture

## Problem

Internal teams often lose time because requests arrive with incomplete information and inconsistent formats. Reviewers then spend their time gathering missing context instead of making decisions.

ApprovalFlow AI reduces this friction by structuring requests at intake time and producing a lightweight AI-generated review package.

## Core components

- `Next.js dashboard`
  - employee submission form
  - review queue
  - request detail view
  - reviewer action panel
- `FastAPI service`
  - request ingestion
  - triage engine
  - summary generation
  - dashboard metrics
- `Seed data layer`
  - in-memory store initialized from sample JSON
  - easy to replace with `Cloud SQL` or `Firestore`

## Request lifecycle

```mermaid
flowchart LR
    A["Employee submits request"] --> B["FastAPI intake endpoint"]
    B --> C["Triage engine classifies workflow"]
    C --> D["Missing-info and risk checks"]
    D --> E["Approver summary + routing suggestion"]
    E --> F["Review queue in Next.js dashboard"]
    F --> G["Approve / reject / request more info"]
```

## AI design choice

The current implementation uses deterministic triage logic so the project is easy to run and review. The architecture keeps the AI step isolated so it can later be swapped with:

- `Vertex AI Gemini` for extraction and summarization
- document parsing for receipts, vendor forms, or policy files
- confidence thresholds that decide when human review is mandatory

## Example GCP deployment

```mermaid
flowchart TD
    U["Employees / Reviewers"] --> W["Next.js frontend on Cloud Run"]
    W --> A["FastAPI API on Cloud Run"]
    A --> V["Vertex AI"]
    A --> D["Cloud SQL or Firestore"]
    A --> P["Pub/Sub notifications"]
```

## Suggested future improvements

- Role-based authentication with Google Workspace SSO
- Attachment storage in `Cloud Storage`
- Slack or email notifications
- Reviewer SLA tracking
- Decision analytics by team and workflow category

