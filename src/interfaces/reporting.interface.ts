export interface TrackingDay {
  date: string;
  opened: number;
}

export interface TrackingAgent {
  email: string;
  fullName: string;
  uplineName: string;
  tracking: TrackingDay[];
}

export interface TrackingResponse {
  success?: boolean;
  dates: string[];
  agents: TrackingAgent[];
}

export interface SalesTrackingAgent {
  no: number;
  email: string;
  fullName: string;
  salesTarget: number;
  totalP: number;
  totalA: number;
  totalPr: number;
  totalS: number;
  actualSales: number;
}

export interface SalesTrackingResponse {
  success?: boolean;
  month?: string;
  agents: SalesTrackingAgent[];
}

export interface BulkReportDayData {
  [key: string]: unknown;
  date?: string;
  day?: string;
  s_daily?: unknown[];
}

export interface BulkReportWeek {
  [key: string]: unknown;
  week?: string;
  data?: BulkReportDayData[];
}

export interface BulkReportAgentReport {
  success?: boolean;
  agentId?: string;
  email?: string;
  agentName?: string;
  month?: string;
  weeklyData?: BulkReportWeek[];
  monthlyPAS?: Record<string, unknown>;
}

export interface BulkReportResponse {
  success?: boolean;
  month?: string;
  reports?: BulkReportAgentReport[];
}
