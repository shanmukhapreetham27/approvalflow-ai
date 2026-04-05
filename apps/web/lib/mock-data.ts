import { AIAnalysis, DashboardMetrics, InternalRequest, RequestPayload } from "@/lib/types";

const classify = (payload: RequestPayload): AIAnalysis => {
  const haystack = `${payload.title} ${payload.request_text}`.toLowerCase();

  const determineCategory = () => {
    if (/(access|github|slack|permission|provision)/.test(haystack)) {
      return ["access_request", "IT Operations", "Identity and Access Manager"] as const;
    }
    if (/(expense|receipt|reimburse|invoice|dinner)/.test(haystack)) {
      return ["expense_reimbursement", "Finance Operations", "Expense Reviewer"] as const;
    }
    if (/(vendor|security review|questionnaire|agency)/.test(haystack)) {
      return ["vendor_onboarding", "Procurement + Security", "Vendor Risk Lead"] as const;
    }
    if (/(purchase|procure|seat|license|subscription)/.test(haystack)) {
      return ["procurement", "Procurement", "Software Procurement Manager"] as const;
    }
    if (/(travel|hotel|flight|offsite)/.test(haystack)) {
      return ["travel_exception", "Workplace Operations", "Travel Program Owner"] as const;
    }
    return ["general_operations", "Corporate Operations", "Operations Lead"] as const;
  };

  const [category, route_team, suggested_approver] = determineCategory();

  const missing_fields: string[] = [];
  if (category === "access_request") {
    if (!payload.manager_name) missing_fields.push("manager_name");
    if (!payload.target_systems.length) missing_fields.push("target_systems");
  }
  if (category === "expense_reimbursement") {
    if (!payload.amount_jpy) missing_fields.push("amount_jpy");
    if (!payload.attachment_names.length) missing_fields.push("attachment_names");
  }
  if (category === "vendor_onboarding" || category === "procurement") {
    if (!payload.amount_jpy) missing_fields.push("amount_jpy");
    if (!payload.vendor_name) missing_fields.push("vendor_name");
  }

  const priority =
    /urgent|blocking|time-sensitive|today/.test(haystack) || (payload.amount_jpy ?? 0) >= 250000
      ? "high"
      : payload.due_date
        ? "medium"
        : "low";

  const follow_up_questions = missing_fields.map((field) => {
    const labels: Record<string, string> = {
      manager_name: "Who is the approving manager for this request?",
      target_systems: "Which systems should be provisioned?",
      amount_jpy: "What is the expected amount in JPY?",
      attachment_names: "Can you attach the required supporting file?",
      vendor_name: "Which vendor should be associated with the request?"
    };

    return labels[field] ?? `Please provide ${field.replaceAll("_", " ")}.`;
  });

  const risk_flags: string[] = [];
  if ((payload.amount_jpy ?? 0) >= 500000) {
    risk_flags.push("High-value request above fast-lane threshold");
  }
  if (missing_fields.length) {
    risk_flags.push("Reviewer should request missing information before approval");
  }

  return {
    category,
    route_team,
    suggested_approver,
    priority,
    confidence_score: 0.76,
    missing_fields,
    follow_up_questions,
    risk_flags,
    summary: `${payload.requester_name} submitted a ${category.replaceAll("_", " ")} request for ${route_team}. Priority is ${priority}.`
  };
};

const timestamp = (index: number) => new Date(Date.now() - index * 3_600_000).toISOString();

export const mockRequests: InternalRequest[] = [
  {
    id: "req_mock_01",
    created_at: timestamp(1),
    status: "ready_for_review",
    title: "Need GitHub and Terraform Cloud access for new platform engineer",
    requester_name: "Ami Sato",
    requester_email: "ami.sato@company.internal",
    department: "Platform Engineering",
    request_text:
      "A new engineer joins on Monday and is blocked on GitHub and Terraform Cloud access. Please provision access before onboarding starts.",
    manager_name: "Kenji Watanabe",
    amount_jpy: null,
    due_date: "2026-04-08",
    target_systems: ["GitHub", "Terraform Cloud"],
    vendor_name: null,
    attachment_names: ["onboarding-checklist.pdf"],
    analysis: classify({
      title: "Need GitHub and Terraform Cloud access for new platform engineer",
      requester_name: "Ami Sato",
      requester_email: "ami.sato@company.internal",
      department: "Platform Engineering",
      request_text:
        "A new engineer joins on Monday and is blocked on GitHub and Terraform Cloud access. Please provision access before onboarding starts.",
      manager_name: "Kenji Watanabe",
      amount_jpy: null,
      due_date: "2026-04-08",
      target_systems: ["GitHub", "Terraform Cloud"],
      vendor_name: null,
      attachment_names: ["onboarding-checklist.pdf"]
    })
  },
  {
    id: "req_mock_02",
    created_at: timestamp(3),
    status: "awaiting_more_info",
    title: "Reimburse customer dinner after Osaka workshop",
    requester_name: "Nina Roy",
    requester_email: "nina.roy@company.internal",
    department: "Sales",
    request_text:
      "Please reimburse the dinner expense from the Osaka customer workshop. I added the reason but still need to upload the receipt scan.",
    manager_name: "Akira Fujimoto",
    amount_jpy: 18400,
    due_date: "2026-04-10",
    target_systems: [],
    vendor_name: null,
    attachment_names: [],
    analysis: classify({
      title: "Reimburse customer dinner after Osaka workshop",
      requester_name: "Nina Roy",
      requester_email: "nina.roy@company.internal",
      department: "Sales",
      request_text:
        "Please reimburse the dinner expense from the Osaka customer workshop. I added the reason but still need to upload the receipt scan.",
      manager_name: "Akira Fujimoto",
      amount_jpy: 18400,
      due_date: "2026-04-10",
      target_systems: [],
      vendor_name: null,
      attachment_names: []
    })
  },
  {
    id: "req_mock_03",
    created_at: timestamp(6),
    status: "ready_for_review",
    title: "Purchase 25 Figma enterprise seats for design onboarding",
    requester_name: "Tara Menon",
    requester_email: "tara.menon@company.internal",
    department: "Design",
    request_text:
      "Please help procure 25 Figma enterprise seats for the design team expansion this quarter. This is time-sensitive because onboarding starts next week.",
    manager_name: "Daichi Mori",
    amount_jpy: 540000,
    due_date: "2026-04-12",
    target_systems: ["Figma"],
    vendor_name: "Figma",
    attachment_names: ["budget-approval.pdf"],
    analysis: classify({
      title: "Purchase 25 Figma enterprise seats for design onboarding",
      requester_name: "Tara Menon",
      requester_email: "tara.menon@company.internal",
      department: "Design",
      request_text:
        "Please help procure 25 Figma enterprise seats for the design team expansion this quarter. This is time-sensitive because onboarding starts next week.",
      manager_name: "Daichi Mori",
      amount_jpy: 540000,
      due_date: "2026-04-12",
      target_systems: ["Figma"],
      vendor_name: "Figma",
      attachment_names: ["budget-approval.pdf"]
    })
  }
];

export const buildMetrics = (requests: InternalRequest[]): DashboardMetrics => ({
  total_requests: requests.length,
  ready_for_review: requests.filter((request) => request.status === "ready_for_review").length,
  awaiting_more_info: requests.filter((request) => request.status === "awaiting_more_info").length,
  high_priority: requests.filter((request) => request.analysis.priority === "high").length
});

export const analyzeMockPayload = (payload: RequestPayload) => classify(payload);

export const buildMockRequest = (payload: RequestPayload): InternalRequest => {
  const analysis = classify(payload);
  return {
    ...payload,
    id: `req_mock_${Math.random().toString(36).slice(2, 8)}`,
    created_at: new Date().toISOString(),
    status: analysis.missing_fields.length ? "awaiting_more_info" : "ready_for_review",
    analysis
  };
};
