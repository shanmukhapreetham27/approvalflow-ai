"use client";

import { InternalRequest } from "@/lib/types";

type QueueListProps = {
  requests: InternalRequest[];
  search: string;
  onSearchChange: (value: string) => void;
  selectedId: string | null;
  onSelect: (requestId: string) => void;
};

const statusLabel: Record<InternalRequest["status"], string> = {
  ready_for_review: "Ready",
  awaiting_more_info: "Need info",
  approved: "Approved",
  rejected: "Rejected"
};

export function QueueList({
  requests,
  search,
  onSearchChange,
  selectedId,
  onSelect
}: QueueListProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Review Queue</p>
          <h2>Prioritized internal requests</h2>
        </div>
        <span className="chip">{requests.length} requests</span>
      </div>

      <label className="search-box">
        Search queue
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title, department, or requester"
        />
      </label>

      <div className="queue-list">
        {requests.map((request) => (
          <button
            key={request.id}
            type="button"
            className={`queue-card ${selectedId === request.id ? "queue-card-active" : ""}`}
            onClick={() => onSelect(request.id)}
          >
            <div className="queue-topline">
              <span className={`pill priority-${request.analysis.priority}`}>
                {request.analysis.priority}
              </span>
              <span className="pill neutral">{statusLabel[request.status]}</span>
            </div>
            <h3>{request.title}</h3>
            <p>
              {request.requester_name} · {request.department}
            </p>
            <div className="queue-meta">
              <span>{request.analysis.route_team}</span>
              <span>{request.analysis.category.replaceAll("_", " ")}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
