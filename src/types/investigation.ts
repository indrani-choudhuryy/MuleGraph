export type NavPage =
  | 'overview'
  | 'alerts'
  | 'investigations'
  | 'network'
  | 'risk-analysis'
  | 'case-reports'
  | 'settings';

export type RiskLevel = 'High' | 'Medium' | 'Low';

export type CaseDecision = 'pending' | 'confirmed_fraud' | 'dismissed_monitor';

export interface RiskExplanation {
  id: string;
  label: string;
  detail: string;
  contribution: number; // 0-100 relative bar weight
  group: 'Temporal' | 'Flow' | 'Community' | 'Graph Context';
}

export interface TimelineHop {
  step: number;
  fromAccount: string;
  toAccount: string;
  amount: number;
  currency: string;
  timestamp: string;
  dayLabel: string;
  deltaMinutes?: number;
  note: string;
}

export interface GraphNode {
  id: string;
  shortLabel: string;
  baseRole: 'selected' | 'elevated' | 'ordinary';
  baseScore: number;
  hopDistance: 0 | 1 | 2;
  x: number;
  y: number;
  inDegree: number;
  outDegree: number;
  communityId: string;
  totalVolume: number;
  retentionRatio: number; // 0..1
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  amount: number;
  currency: string;
  timestamp: string;
  isCyclePath: boolean;
  hopOrder?: number;
}

export interface AccountAlert {
  rank: number;
  accountId: string; // Hashed ID, e.g., 8f3a...c21
  fullHash: string;
  score: number; // 0..100 illustrative score
  riskLevel: RiskLevel;
  communityId: string;
  cycleHops: number;
  cycleWindowHours: number;
  retentionPct: number;
  turnoverRatio: number;
  flaggedNeighbours: number;
  txCount7d: number;
  volume7d: number;
  lastActivity: string;
  summary: string;
  explanations: RiskExplanation[];
  timeline: TimelineHop[];
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface CaseAuditEntry {
  id: string;
  accountId: string;
  decision: CaseDecision;
  decidedAt: string;
  analyst: string;
  dampingAlpha: number;
  scoreAtDecision: number;
  elevatedNeighboursCount: number;
  note: string;
}

export interface DashboardSettings {
  analystName: string;
  analystRole: string;
  institutionLabel: string;
  defaultDampingAlpha: number;
  defaultAlertThreshold: number;
  cycleWindowHours: number;
  cycleToleranceMinutes: number;
  includeDisclaimerInExports: boolean;
  autoHighlightCycles: boolean;
  compactTables: boolean;
}
