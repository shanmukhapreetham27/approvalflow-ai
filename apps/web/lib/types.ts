export type RequestStatus =
  | "ready_for_review"
  | "awaiting_more_info"
  | "approved"
  | "rejected";

export type PriorityLevel = "low" | "medium" | "high";

export type RequestCategory =
  | "access_request"
  | "expense_reimbursement"
  | "vendor_onboarding"
  | "procurement"
  | "travel_exception"
  | "general_operations";

export interface RequestPayload {
  title: string;
  requester_name: string;
  requester_email: string;
  department: string;
  request_text: string;
  manager_name: string | null;
  amount_jpy: number | null;
  due_date: string | null;
  target_systems: string[];
  vendor_name: string | null;
  attachment_names: string[];
}

export interface AIAnalysis {
  category: RequestCategory;
  route_team: string;
  suggested_approver: string;
  priority: PriorityLevel;
  confidence_score: number;
  missing_fields: string[];
  follow_up_questions: string[];
  risk_flags: string[];
  summary: string;
}

export interface InternalRequest extends RequestPayload {
  id: string;
  created_at: string;
  status: RequestStatus;
  analysis: AIAnalysis;
  reviewer_note?: string | null;
}

export interface DashboardMetrics {
  total_requests: number;
  ready_for_review: number;
  awaiting_more_info: number;
  high_priority: number;
}

export interface DashboardData {
  requests: InternalRequest[];
  metrics: DashboardMetrics;
  mode: "live" | "mock";
}
