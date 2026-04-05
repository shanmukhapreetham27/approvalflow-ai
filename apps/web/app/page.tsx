"use client";

import { startTransition, useDeferredValue, useEffect, useState } from "react";

import { QueueList } from "@/components/queue-list";
import { RequestDetail } from "@/components/request-detail";
import { RequestForm } from "@/components/request-form";
import { applyDecision, createRequest, getDashboardData, previewAnalysis } from "@/lib/api";
import { buildMetrics } from "@/lib/mock-data";
import { AIAnalysis, DashboardMetrics, InternalRequest, RequestPayload } from "@/lib/types";

const emptyMetrics: DashboardMetrics = {
  total_requests: 0,
  ready_for_review: 0,
  awaiting_more_info: 0,
  high_priority: 0
};

export default function HomePage() {
  const [requests, setRequests] = useState<InternalRequest[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics>(emptyMetrics);
  const [mode, setMode] = useState<"live" | "mock">("mock");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [analysisPreview, setAnalysisPreview] = useState<AIAnalysis | null>(null);
  const [search, setSearch] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Loading dashboard...");

  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    void loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setIsBusy(true);
    const dashboard = await getDashboardData();
    setRequests(dashboard.requests);
    setMetrics(dashboard.metrics);
    setMode(dashboard.mode);
    setSelectedId((current) => current ?? dashboard.requests[0]?.id ?? null);
    setStatusMessage(
      dashboard.mode === "live"
        ? "Connected to FastAPI service."
        : "Running in demo mode with local mock data."
    );
    setIsBusy(false);
  };

  const filteredRequests = requests.filter((request) => {
    const haystack = `${request.title} ${request.department} ${request.requester_name}`.toLowerCase();
    return haystack.includes(deferredSearch.toLowerCase());
  });

  const selectedRequest =
    filteredRequests.find((request) => request.id === selectedId) ??
    requests.find((request) => request.id === selectedId) ??
    null;

  const handlePreview = async (payload: RequestPayload) => {
    setIsBusy(true);
    const analysis = await previewAnalysis(payload);
    setAnalysisPreview(analysis);
    setStatusMessage("AI triage preview generated.");
    setIsBusy(false);
  };

  const handleSubmit = async (payload: RequestPayload) => {
    setIsBusy(true);
    const created = await createRequest(payload);
    startTransition(() => {
      setRequests((current) => {
        const updated = [created, ...current];
        setMetrics(buildMetrics(updated));
        return updated;
      });
      setSelectedId(created.id);
      setAnalysisPreview(null);
      setStatusMessage("New request added to the review queue.");
    });
    setIsBusy(false);
  };

  const handleDecision = async (
    requestId: string,
    decision: "approved" | "awaiting_more_info" | "rejected",
    note: string
  ) => {
    setIsBusy(true);
    const liveUpdated = await applyDecision(requestId, decision, note);

    startTransition(() => {
      setRequests((current) => {
        const updated = current.map((request) =>
          request.id === requestId
            ? {
                ...request,
                status: liveUpdated?.status ?? decision,
                reviewer_note:
                  liveUpdated?.reviewer_note ?? `Operations Reviewer: ${note || "Updated from dashboard."}`
              }
            : request
        );
        setMetrics(buildMetrics(updated));
        return updated;
      });
      setStatusMessage(`Request marked as ${decision.replaceAll("_", " ")}.`);
    });

    setIsBusy(false);
  };

  return (
    <main className="page-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Internal Operations Accelerator</p>
          <h1>ApprovalFlow AI</h1>
          <p className="hero-copy">
            A lightweight approval assistant that classifies internal requests, identifies missing
            context, and prepares approvers with a cleaner review queue.
          </p>
        </div>
        <div className="hero-aside">
          <span className={`mode-badge ${mode}`}>{mode === "live" ? "API live" : "Demo mode"}</span>
          <p>{statusMessage}</p>
        </div>
      </section>

      <section className="metrics-grid">
        <article className="metric-card">
          <span>Total requests</span>
          <strong>{metrics.total_requests}</strong>
        </article>
        <article className="metric-card">
          <span>Ready for review</span>
          <strong>{metrics.ready_for_review}</strong>
        </article>
        <article className="metric-card">
          <span>Awaiting details</span>
          <strong>{metrics.awaiting_more_info}</strong>
        </article>
        <article className="metric-card">
          <span>High priority</span>
          <strong>{metrics.high_priority}</strong>
        </article>
      </section>

      <section className="workspace-grid">
        <RequestForm
          isBusy={isBusy}
          analysisPreview={analysisPreview}
          onPreview={handlePreview}
          onSubmit={handleSubmit}
        />
        <QueueList
          requests={filteredRequests}
          search={search}
          onSearchChange={setSearch}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </section>

      <RequestDetail request={selectedRequest} isBusy={isBusy} onDecision={handleDecision} />
    </main>
  );
}
