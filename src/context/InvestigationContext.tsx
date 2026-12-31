import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_SETTINGS, INITIAL_AUDIT_LOG, MOCK_ACCOUNTS } from '../data/mockData';
import type {
  AccountAlert,
  CaseAuditEntry,
  CaseDecision,
  DashboardSettings,
  NavPage,
} from '../types/investigation';

interface InvestigationContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  accounts: AccountAlert[];
  filteredAlerts: AccountAlert[];
  selectedAccountId: string;
  selectedAccount: AccountAlert;
  selectAccount: (accountId: string, navigateToInvestigate?: boolean) => void;
  alertThreshold: number;
  setAlertThreshold: (value: number) => void;
  dampingAlpha: number;
  setDampingAlpha: (value: number) => void;
  decisions: Record<string, CaseDecision>;
  recordDecision: (accountId: string, decision: CaseDecision, note?: string) => void;
  auditLog: CaseAuditEntry[];
  settings: DashboardSettings;
  updateSettings: (patch: Partial<DashboardSettings>) => void;
  getEffectiveNeighbourScore: (
    sourceAccount: AccountAlert,
    neighbourId: string,
    baseScore: number,
    hopDistance: 0 | 1 | 2
  ) => { effectiveScore: number; elevatedByPropagation: boolean };
  toast: { message: string; tone: 'success' | 'info' | 'warning' } | null;
  showToast: (message: string, tone?: 'success' | 'info' | 'warning') => void;
}

const InvestigationContext = createContext<InvestigationContextValue | null>(null);

export function InvestigationProvider({ children }: { children: ReactNode }) {
  const [activePage, setActivePage] = useState<NavPage>('overview');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(MOCK_ACCOUNTS[0].accountId);
  const [alertThreshold, setAlertThreshold] = useState<number>(DEFAULT_SETTINGS.defaultAlertThreshold);
  const [dampingAlpha, setDampingAlpha] = useState<number>(DEFAULT_SETTINGS.defaultDampingAlpha);
  const [settings, setSettings] = useState<DashboardSettings>(DEFAULT_SETTINGS);
  const [decisions, setDecisions] = useState<Record<string, CaseDecision>>({
    '07bd...f58': 'dismissed_monitor',
  });
  const [auditLog, setAuditLog] = useState<CaseAuditEntry[]>(INITIAL_AUDIT_LOG);
  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'info' | 'warning';
  } | null>(null);

  const showToast = (message: string, tone: 'success' | 'info' | 'warning' = 'info') => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const selectedAccount = useMemo(
    () => MOCK_ACCOUNTS.find((a) => a.accountId === selectedAccountId) ?? MOCK_ACCOUNTS[0],
    [selectedAccountId]
  );

  const filteredAlerts = useMemo(
    () => MOCK_ACCOUNTS.filter((a) => a.score >= alertThreshold),
    [alertThreshold]
  );

  const selectAccount = (accountId: string, navigateToInvestigate = false) => {
    setSelectedAccountId(accountId);
    if (navigateToInvestigate) {
      setActivePage('investigations');
    }
  };

  const getEffectiveNeighbourScore = (
    sourceAccount: AccountAlert,
    neighbourId: string,
    baseScore: number,
    hopDistance: 0 | 1 | 2
  ) => {
    if (hopDistance === 0) {
      return { effectiveScore: baseScore, elevatedByPropagation: false };
    }
    const sourceDecision = decisions[sourceAccount.accountId];
    const nodeMeta = sourceAccount.nodes.find((n) => n.id === neighbourId);
    const isBaseElevated = nodeMeta?.baseRole === 'elevated';

    // Illustrative client-side damping preview (NOT a backend Personalized PageRank engine)
    if (sourceDecision === 'confirmed_fraud') {
      const hopDecay = hopDistance === 1 ? dampingAlpha : dampingAlpha * dampingAlpha;
      const boost = Math.round(28 * hopDecay);
      const effectiveScore = Math.min(99, baseScore + boost);
      return {
        effectiveScore,
        elevatedByPropagation: effectiveScore >= 70 || isBaseElevated,
      };
    }

    const previewElevated = isBaseElevated && dampingAlpha >= 0.25;
    const previewBoost = isBaseElevated ? Math.round((dampingAlpha - 0.2) * 10) : 0;
    return {
      effectiveScore: Math.max(0, Math.min(99, baseScore + previewBoost)),
      elevatedByPropagation: previewElevated,
    };
  };

  const recordDecision = (accountId: string, decision: CaseDecision, note?: string) => {
    const target = MOCK_ACCOUNTS.find((a) => a.accountId === accountId);
    if (!target) return;

    setDecisions((prev) => ({ ...prev, [accountId]: decision }));

    const elevatedCount = target.nodes.filter((n) => {
      if (n.hopDistance === 0) return false;
      if (decision === 'confirmed_fraud') {
        const boost = Math.round(28 * (n.hopDistance === 1 ? dampingAlpha : dampingAlpha * dampingAlpha));
        return Math.min(99, n.baseScore + boost) >= 70 || n.baseRole === 'elevated';
      }
      return false;
    }).length;

    const entry: CaseAuditEntry = {
      id: `CASE-2026-${String(auditLog.length + 1).padStart(3, '0')}`,
      accountId,
      decision,
      decidedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · Today',
      analyst: settings.analystName,
      dampingAlpha,
      scoreAtDecision: target.score,
      elevatedNeighboursCount: elevatedCount,
      note:
        note ??
        (decision === 'confirmed_fraud'
          ? `Illustrative confirmation recorded. Simulated 2-hop risk preview updated (α = ${dampingAlpha.toFixed(2)}).`
          : 'Dismissed for escalation and placed under illustrative passive monitoring.'),
    };

    setAuditLog((prev) => [entry, ...prev]);

    if (decision === 'confirmed_fraud') {
      showToast(
        `Illustrative fraud confirmed for ${accountId}. ${elevatedCount} neighbour(s) highlighted at α = ${dampingAlpha.toFixed(2)}.`,
        'warning'
      );
    } else if (decision === 'dismissed_monitor') {
      showToast(`${accountId} dismissed and moved to monitoring (illustrative state).`, 'info');
    } else {
      showToast(`${accountId} reset to pending review.`, 'info');
    }
  };

  const updateSettings = (patch: Partial<DashboardSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (patch.defaultAlertThreshold !== undefined) {
        setAlertThreshold(patch.defaultAlertThreshold);
      }
      if (patch.defaultDampingAlpha !== undefined) {
        setDampingAlpha(patch.defaultDampingAlpha);
      }
      return next;
    });
    showToast('Workspace preferences updated locally.', 'success');
  };

  return (
    <InvestigationContext.Provider
      value={{
        activePage,
        setActivePage,
        accounts: MOCK_ACCOUNTS,
        filteredAlerts,
        selectedAccountId,
        selectedAccount,
        selectAccount,
        alertThreshold,
        setAlertThreshold,
        dampingAlpha,
        setDampingAlpha,
        decisions,
        recordDecision,
        auditLog,
        settings,
        updateSettings,
        getEffectiveNeighbourScore,
        toast,
        showToast,
      }}
    >
      {children}
    </InvestigationContext.Provider>
  );
}

export function useInvestigation(): InvestigationContextValue {
  const ctx = useContext(InvestigationContext);
  if (!ctx) {
    throw new Error('useInvestigation must be used inside InvestigationProvider');
  }
  return ctx;
}
