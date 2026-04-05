import {
  analyzeMockPayload,
  buildMetrics,
  buildMockRequest,
  mockRequests
} from "@/lib/mock-data";
import { AIAnalysis, DashboardData, InternalRequest, RequestPayload } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function getDashboardData(): Promise<DashboardData> {
  try {
    const [requests, metrics] = await Promise.all([
      requestJson<InternalRequest[]>("/api/requests"),
      requestJson<DashboardData["metrics"]>("/api/metrics")
    ]);

    return { requests, metrics, mode: "live" };
  } catch {
    return {
      requests: mockRequests,
      metrics: buildMetrics(mockRequests),
      mode: "mock"
    };
  }
}

export async function previewAnalysis(payload: RequestPayload): Promise<AIAnalysis> {
  try {
    return await requestJson<AIAnalysis>("/api/requests/analyze", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  } catch {
    return analyzeMockPayload(payload);
  }
}

export async function createRequest(payload: RequestPayload): Promise<InternalRequest> {
  try {
    return await requestJson<InternalRequest>("/api/requests", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  } catch {
    return buildMockRequest(payload);
  }
}

export async function applyDecision(
  requestId: string,
  decision: "approved" | "awaiting_more_info" | "rejected",
  reviewer_note: string
): Promise<InternalRequest | null> {
  try {
    return await requestJson<InternalRequest>(`/api/requests/${requestId}/decision`, {
      method: "POST",
      body: JSON.stringify({
        decision,
        reviewed_by: "Operations Reviewer",
        reviewer_note
      })
    });
  } catch {
    return null;
  }
}
