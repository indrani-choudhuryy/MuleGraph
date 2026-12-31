import type { AccountAlert, CaseDecision } from '../types/investigation';

export interface CaseExportPayload {
  schemaVersion: string;
  exportedAt: string;
  platform: string;
  problemStatement: string;
  dataNotice: string;
  caseSummary: {
    accountId: string;
    hashedAccountReference: string;
    illustrativeScore: number;
    riskBand: string;
    reviewStatus: CaseDecision;
    communityId: string;
    cyclePattern: string;
    flaggedNeighbours: number;
    volume7dUSD: number;
  };
  propagationParameters: {
    dampingAlpha: number;
    alertVolumeThreshold: number;
    elevatedNeighboursCount: number;
    modelStatus: string;
  };
  topRiskExplanations: Array<{
    rank: number;
    factor: string;
    group: string;
    relativeContribution: number;
    explanation: string;
  }>;
  threeHopTimeline: Array<{
    hop: number;
    fromAccount: string;
    toAccount: string;
    amount: number;
    currency: string;
    timestamp: string;
    elapsedFromPriorMinutes: number | null;
    note: string;
  }>;
  subgraphSnapshot: {
    nodeCount: number;
    edgeCount: number;
    nodes: Array<{
      id: string;
      role: string;
      hopDistance: number;
      baseScore: number;
    }>;
    edges: Array<{
      source: string;
      target: string;
      amount: number;
      currency: string;
      timestamp: string;
      isCyclePath: boolean;
    }>;
  };
}

export function buildCaseExportPayload(
  account: AccountAlert,
  decision: CaseDecision,
  dampingAlpha: number,
  alertThreshold: number,
  elevatedNeighboursCount: number,
  includeDisclaimer: boolean
): CaseExportPayload {
  return {
    schemaVersion: '1.0.0-phase1-mock',
    exportedAt: new Date().toISOString(),
    platform: 'MuleGraph Financial Investigation Console (Phase 1 Prototype)',
    problemStatement: 'TechFiesta\'27 — FT-04: AI-Based Detection of Money-Mule & Layered Transaction Networks',
    dataNotice: includeDisclaimer
      ? 'ILLUSTRATIVE PROTOTYPE DATA ONLY. This JSON does not represent real fraud findings, live model predictions, or backend pipeline outputs. Accounts are flagged for human review, never accused.'
      : 'Prototype export generated from client-side illustrative dataset.',
    caseSummary: {
      accountId: account.accountId,
      hashedAccountReference: account.fullHash,
      illustrativeScore: account.score,
      riskBand: account.riskLevel,
      reviewStatus: decision,
      communityId: account.communityId,
      cyclePattern: `${account.cycleHops}-hop time-respecting cycle within ${account.cycleWindowHours}h`,
      flaggedNeighbours: account.flaggedNeighbours,
      volume7dUSD: account.volume7d,
    },
    propagationParameters: {
      dampingAlpha: Number(dampingAlpha.toFixed(2)),
      alertVolumeThreshold: alertThreshold,
      elevatedNeighboursCount,
      modelStatus: 'Not connected (Phase 1 UI foundation — illustrative simulation only)',
    },
    topRiskExplanations: account.explanations.map((exp, idx) => ({
      rank: idx + 1,
      factor: exp.label,
      group: exp.group,
      relativeContribution: exp.contribution,
      explanation: exp.detail,
    })),
    threeHopTimeline: account.timeline.map((hop) => ({
      hop: hop.step,
      fromAccount: hop.fromAccount,
      toAccount: hop.toAccount,
      amount: hop.amount,
      currency: hop.currency,
      timestamp: hop.timestamp,
      elapsedFromPriorMinutes: hop.deltaMinutes ?? null,
      note: hop.note,
    })),
    subgraphSnapshot: {
      nodeCount: account.nodes.length,
      edgeCount: account.edges.length,
      nodes: account.nodes.map((n) => ({
        id: n.id,
        role: n.baseRole,
        hopDistance: n.hopDistance,
        baseScore: n.baseScore,
      })),
      edges: account.edges.map((e) => ({
        source: e.source,
        target: e.target,
        amount: e.amount,
        currency: e.currency,
        timestamp: e.timestamp,
        isCyclePath: e.isCyclePath,
      })),
    },
  };
}

export function downloadCaseJson(payload: CaseExportPayload): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeId = payload.caseSummary.accountId.replace(/[^a-zA-Z0-9]/g, '_');
  link.href = url;
  link.download = `mulegraph_case_${safeId}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
