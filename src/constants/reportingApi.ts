export const reportingApi = {
  trackingAllAgents: "/tracking/all-agents",
  salesTrackingAllAgents: "/tracking/sales-all-agents",
  monthlyBulkReport: "/pas/monthly/bulk",
  annualYtdAgent: "/get-annual-YTD-for-agent",
  annualYtdAgents: "/get-annual-YTD-for-agents",
} as const;

export const annualPremiumField = "totalPremiumYearly" as const;
