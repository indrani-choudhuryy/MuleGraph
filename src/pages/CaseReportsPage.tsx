import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { DecisionBadge } from '../components/ui/RiskBadge';
import { EmptyState } from '../components/ui/StateFeedback';
import { useInvestigation } from '../context/InvestigationContext';
import { buildCaseExportPayload, downloadCaseJson } from '../utils/exportCase';

export function CaseReportsPage() {
  const {
    auditLog,
    accounts,
    selectedAccount,
    decisions,
    dampingAlpha,
    alertThreshold,
    settings,
    getEffectiveNeighbourScore,
    showToast,
  } = useInvestigation();

  const [filter, setFilter] = useState<'all' | 'confirmed_fraud' | 'dismissed_monitor' | 'pending'>(
    'all'
  );
  const [showPreview, setShowPreview] = useState(true);

  const visibleEntries = useMemo(() => {
    if (filter === 'all') return auditLog;
    return auditLog.filter((e) => e.decision === filter);
  }, [auditLog, filter]);

  const previewPayload = useMemo(() => {
    const elevatedCount = selectedAccount.nodes.filter(
      (n) =>
        n.hopDistance > 0 &&
        getEffectiveNeighbourScore(selectedAccount, n.id, n.baseScore, n.hopDistance)
          .elevatedByPropagation
    ).length;

    return buildCaseExportPayload(
      selectedAccount,
      decisions[selectedAccount.accountId] ?? 'pending',
      dampingAlpha,
      alertThreshold,
      elevatedCount,
      settings.includeDisclaimerInExports
    );
  }, [
    selectedAccount,
    decisions,
    dampingAlpha,
    alertThreshold,
    settings.includeDisclaimerInExports,
    getEffectiveNeighbourScore,
  ]);

  const handleExportEntry = (accountId: string) => {
    const target = accounts.find((a) => a.accountId === accountId);
    if (!target) return;
    const payload = buildCaseExportPayload(
      target,
      decisions[target.accountId] ?? 'pending',
      dampingAlpha,
      alertThreshold,
      target.flaggedNeighbours,
      settings.includeDisclaimerInExports
    );
    downloadCaseJson(payload);
    showToast(`Exported ${accountId}.json`, 'success');
  };

  return (
    <div className="mg-fade-in space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-0.5 rounded-md border p-0.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          {(
            [
              ['all', 'All'],
              ['confirmed_fraud', 'Confirmed'],
              ['dismissed_monitor', 'Monitoring'],
              ['pending', 'Pending'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className="rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors"
              style={{
                backgroundColor: filter === key ? 'var(--accent)' : 'transparent',
                color: filter === key ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-secondary)',
            }}
          >
            {showPreview ? 'Hide JSON' : 'Show JSON'}
          </button>
          <button
            type="button"
            onClick={() => {
              downloadCaseJson(previewPayload);
              showToast(`Exported ${selectedAccount.accountId}.json`, 'success');
            }}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Download className="h-3.5 w-3.5" />
            Export {selectedAccount.accountId}
          </button>
        </div>
      </div>

      {/* Audit table */}
      {visibleEntries.length === 0 ? (
        <EmptyState
          title="No matching cases"
          description="Confirm or dismiss an account in Investigations to log entries."
          actionLabel="Show all"
          onAction={() => setFilter('all')}
        />
      ) : (
        <div
          className="overflow-hidden rounded-lg border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[12.5px]">
              <thead
                className="border-b text-[11px] font-medium uppercase tracking-[0.04em]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-muted)',
                }}
              >
                <tr>
                  <th className="px-4 py-2.5">Case ID</th>
                  <th className="px-4 py-2.5">Account</th>
                  <th className="px-4 py-2.5">Decision</th>
                  <th className="px-4 py-2.5">Score / α</th>
                  <th className="px-4 py-2.5">Analyst</th>
                  <th className="px-4 py-2.5 text-right">Export</th>
                </tr>
              </thead>
              <tbody>
                {visibleEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b last:border-b-0 transition-colors"
                    style={{ borderColor: 'var(--border-default)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <td className="px-4 py-2.5">
                      <span
                        className="font-mono text-[12px] font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {entry.id}
                      </span>
                      <span
                        className="ml-2 text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {entry.decidedAt}
                      </span>
                    </td>
                    <td
                      className="px-4 py-2.5 font-mono font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {entry.accountId}
                    </td>
                    <td className="px-4 py-2.5">
                      <DecisionBadge decision={entry.decision} />
                    </td>
                    <td
                      className="tabular-nums px-4 py-2.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {entry.scoreAtDecision} · {entry.dampingAlpha.toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5" style={{ color: 'var(--text-secondary)' }}>
                      {entry.analyst}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleExportEntry(entry.accountId)}
                        className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-medium transition-colors"
                        style={{
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-primary)',
                          backgroundColor: 'var(--bg-surface)',
                        }}
                      >
                        <Download className="h-3 w-3" />
                        JSON
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* JSON Preview */}
      {showPreview && (
        <div
          className="overflow-hidden rounded-lg border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div
            className="flex items-center justify-between border-b px-4 py-2.5"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-default)',
            }}
          >
            <span
              className="text-[12px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              JSON Preview · {selectedAccount.accountId}
            </span>
            <span className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
              v1.0.0-phase1-mock
            </span>
          </div>
          <pre
            className="max-h-[320px] overflow-auto p-4 font-mono text-[11.5px] leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
            }}
          >
            {JSON.stringify(previewPayload, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
