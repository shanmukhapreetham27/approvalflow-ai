# ApprovalFlow AI

ApprovalFlow AI is an internal operations assistant that helps companies triage employee requests before they reach approvers. It is designed for workflows such as software access, procurement, expense reimbursement, vendor onboarding, and travel exceptions.

This project is intentionally scoped like a strong internship deliverable: it solves a realistic internal business problem, combines AI-style reasoning with product thinking, and is small enough to explain clearly in a GitHub review or final presentation.

## What it does

- Ingests internal requests through a web form
- Classifies each request into an operational workflow
- Detects missing information before human review
- Suggests the right owner team and priority level
- Generates an approver-friendly summary and follow-up questions
- Lets reviewers approve, reject, or request more info from a dashboard

## Why it fits AI research and content roles

- Shows how messy operational requests can be transformed into concise, reviewer-ready summaries
- Highlights structured writing, follow-up generation, and explainable AI-assisted workflows
- Uses `Python`, `TypeScript`, `Next.js`, `React`, and `Docker`
- Maps cleanly to a future `GCP + Vertex AI + Cloud Run` production setup
- Demonstrates AI integration with practical workflow automation instead of a generic chatbot

## Tech stack

- Frontend: `Next.js 14`, `React`, `TypeScript`
- Backend: `FastAPI`, `Pydantic`
- Infra: `Docker`, `docker-compose`
- Deployment target: `GCP Cloud Run`, `Cloud SQL / Firestore`, `Vertex AI`

## Repository structure

```text
approvalflow-ai/
  apps/web/              # Next.js dashboard
  services/api/          # FastAPI service and triage logic
  data/                  # Sample seed requests
  docs/                  # Architecture and presentation notes
  docker-compose.yml
```

## Demo workflow

1. An employee submits an internal request.
2. The API analyzes the request and produces:
   - category
   - route team
   - priority
   - missing fields
   - risk flags
   - follow-up questions
   - approver summary
3. The reviewer sees a queue of requests sorted by recency and can take action.

## API endpoints

- `GET /health`
- `GET /api/requests`
- `GET /api/metrics`
- `POST /api/requests/analyze`
- `POST /api/requests`
- `POST /api/requests/{request_id}/decision`

## Local setup

### Option 1: Docker

```bash
docker compose up --build
```

### Option 2: Run separately

Backend:

```bash
cd services/api
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Frontend:

```bash
cd apps/web
npm install
npm run dev
```

## GCP deployment direction

- Deploy the Next.js frontend to `Cloud Run` or `Firebase Hosting`
- Deploy the FastAPI service to `Cloud Run`
- Move the in-memory request store to `Cloud SQL` or `Firestore`
- Replace rule-based triage with `Vertex AI` for structured extraction and richer summaries
- Send reviewer notifications with `Pub/Sub + Cloud Functions`

## Communication angle

Use this project to show:

- how AI can reduce back-and-forth in internal workflows
- how you balance product UX with operational correctness
- how you structure an AI-assisted system so it can start rules-based and evolve into LLM-backed automation
- how complex internal requests can be rewritten into clean, decision-ready summaries for professional audiences

## Resume-ready impact framing

- Built an AI-assisted approval workflow tool for internal operations using `Next.js`, `TypeScript`, `FastAPI`, and `Docker`
- Automated request classification, routing, and missing-information detection across procurement, expense, access, and vendor workflows
- Designed the project for `GCP/Vertex AI` migration with a review dashboard, audit trail, and GitHub-ready documentation
