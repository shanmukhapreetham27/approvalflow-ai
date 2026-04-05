# ApprovalFlow AI Resume Notes

## Resume bullets

- Built `ApprovalFlow AI`, an AI-assisted internal operations tool using `Next.js`, `TypeScript`, `FastAPI`, and `Docker` to streamline approval workflows for access, procurement, expense, and vendor requests.
- Implemented request classification, routing suggestions, missing-information detection, and reviewer summaries to reduce manual back-and-forth before human approval.
- Designed the system for future `GCP` deployment with a modular triage layer that can be upgraded from rule-based automation to `Vertex AI` powered structured extraction and summarization.

## Interview talking points

- Chose an internal operations use case instead of a generic chatbot to align with business acceleration goals.
- Built the AI layer as a replaceable service boundary so the project is demoable now and productionizable later.
- Added fallback mock mode in the frontend so the portfolio demo still works even if backend services are unavailable.
- Balanced deterministic business rules with AI-style UX to show practical product judgment, not just model integration.
