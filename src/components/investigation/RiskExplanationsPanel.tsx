import { Download } from 'lucide-react';
import { useInvestigation } from '../../context/InvestigationContext';
import type { AccountAlert } from '../../types/investigation';
import { buildCaseExportPayload, downloadCaseJson } from '../../utils/exportCase';
import { DecisionBadge } from '../ui/RiskBadge';

export function RiskExplanationsPanel({ account }: { account: AccountAlert }) {
  const {
    decisions,
    recordDecision,
    dampingAlpha,
    alertThreshold,
    settings,
    getEffectiveNeighbourScore,
    showToast,
  } = useInvestigation();

  const currentDecision = decisions[account.accountId] ?? 'pending';

  const elevatedCount = account.nodes.filter(
    (n) =>
      n.hopDistance > 0 &&
      getEffectiveNeighbourScore(account, n.id, n.baseScore, n.hopDistance).elevatedByPropagation
  ).length;

  const handleExport = () => {
    const payload = buildCaseExportPayload(
      account,
      currentDecision,
      dampingAlpha,
      alertThreshold,
      elevatedCount,
      settings.includeDisclaimerInExports
    );
    downloadCaseJson(payload);
    showToast(`Case JSON exported for ${account.accountId}.`, 'success');
  };

  return (
    <div
      className="flex flex-col rounded-lg border p-4"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          className="text-[12px] font-semibold uppercase tracking-[0.04em]"
          style={{ color: 'var(--text-primary)' }}
        >
          Top 5 Risk Factors
        </h2>
        <DecisionBadge decision={currentDecision} />
      </div>

      <div className="mt-4 space-y-3.5">
        {account.explanations.map((item, idx) => (
          <div key={item.id} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <p
                className="text-[12.5px] font-medium leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                <span
                  className="tabular-nums mr-1.5 text-[11px]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {idx + 1}.
                </span>
                {item.label}
              </p>
              <span
                className="tabular-nums shrink-0 text-[11px] font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                {item.contribution}%
              </span>
            </div>
            <div
              className="h-1 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${item.contribution}%`,
                  backgroundColor: idx < 2 ? 'var(--accent)' : 'var(--border-strong)',
                }}
              />
            </div>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {item.group}
            </p>
          </div>
        ))}
      </div>

      <div
        className="mt-5 border-t pt-4"
        style={{ borderColor: 'var(--border-default)' }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[12px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            Disposition
          </h3>
          {currentDecision !== 'pending' && (
            <button
              type="button"
              onClick={() => recordDecision(account.accountId, 'pending')}
              className="text-[11px] hover:underline"
              style={{ color: 'var(--text-muted)' }}
            >
              Reset
            </button>
          )}
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => recordDecision(account.accountId, 'confirmed_fraud')}
            className="rounded-md px-3 py-2 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
            style={{
              backgroundColor: currentDecision === 'confirmed_fraud' ? '#B91C1C' : '#DC2626',
            }}
          >
            Confirm Fraud
          </button>
          <button
            type="button"
            onClick={() => recordDecision(account.accountId, 'dismissed_monitor')}
            className="rounded-md border px-3 py-2 text-[12px] font-medium transition-colors"
            style={{
              backgroundColor:
                currentDecision === 'dismissed_monitor' ? 'var(--bg-subtle)' : 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            Dismiss &amp; Monitor
          </button>
        </div>

        {currentDecision === 'confirmed_fraud' && (
          <p
            className="tabular-nums mt-2.5 text-[11px]"
            style={{ color: 'var(--risk-med-text)' }}
          >
            {elevatedCount} neighbour(s) elevated at α = {dampingAlpha.toFixed(2)}.
          </p>
        )}

        <button
          type="button"
          onClick={handleExport}
          className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-[12px] font-medium transition-colors"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-primary)',
          }}
        >
          <Download className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          Export Case as JSON
        </button>
      </div>
    </div>
  );
}
