import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DecisionBadge, RiskBadge } from '../components/ui/RiskBadge';
import { SliderControl } from '../components/ui/SliderControl';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateFeedback';
import { useInvestigation } from '../context/InvestigationContext';
import { formatCurrency } from '../data/mockData';
import type { RiskLevel } from '../types/investigation';

export function RankedAlertsPage() {
  const {
    filteredAlerts,
    alertThreshold,
    setAlertThreshold,
    dampingAlpha,
    setDampingAlpha,
    decisions,
    selectAccount,
    settings,
  } = useInvestigation();

  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'All' | RiskLevel>('All');
  const [viewMode, setViewMode] = useState<'normal' | 'loading' | 'error'>('normal');

  const rows = useMemo(() => {
    return filteredAlerts.filter((item) => {
      const matchesLevel = levelFilter === 'All' || item.riskLevel === levelFilter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.accountId.toLowerCase().includes(q) ||
        item.communityId.toLowerCase().includes(q);
      return matchesLevel && matchesQuery;
    });
  }, [filteredAlerts, levelFilter, query]);

  const cellPad = settings.compactTables ? 'px-4 py-2' : 'px-4 py-2.5';

  return (
    <div className="mg-fade-in space-y-5">
      {/* Controls bar */}
      <div
        className="grid grid-cols-1 gap-5 rounded-lg border p-4 lg:grid-cols-12"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="lg:col-span-5">
          <SliderControl
            id="alerts-threshold"
            label="Alert threshold"
            value={alertThreshold}
            min={20}
            max={95}
            step={1}
            displayValue={`≥ ${alertThreshold}`}
            leftHint="More"
            centerHint={`${filteredAlerts.length} accounts`}
            rightHint="Fewer"
            onChange={setAlertThreshold}
          />
        </div>
        <div className="lg:col-span-4">
          <SliderControl
            id="alerts-alpha"
            label="Damping (α)"
            value={dampingAlpha}
            min={0}
            max={1}
            step={0.05}
            displayValue={dampingAlpha.toFixed(2)}
            leftHint="0.00"
            rightHint="1.00"
            onChange={setDampingAlpha}
          />
        </div>
        <div className="flex flex-col justify-between gap-1.5 lg:col-span-3">
          <span
            className="text-[11px] font-medium uppercase tracking-[0.04em]"
            style={{ color: 'var(--text-muted)' }}
          >
            State preview
          </span>
          <div className="flex gap-1.5">
            {(['normal', 'loading', 'error'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className="rounded border px-2.5 py-1 text-[11px] font-medium capitalize transition-colors"
                style={{
                  backgroundColor: viewMode === mode ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor:
                    viewMode === mode ? 'var(--accent-soft-border)' : 'var(--border-default)',
                  color: viewMode === mode ? 'var(--accent-soft-text)' : 'var(--text-secondary)',
                }}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by account or cluster…"
            className="w-full rounded-md border py-1.5 pr-3 pl-8 text-[12.5px] focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div
          className="flex items-center gap-0.5 rounded-md border p-0.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          {(['All', 'High', 'Medium', 'Low'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setLevelFilter(level)}
              className="rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors"
              style={{
                backgroundColor: levelFilter === level ? 'var(--accent)' : 'transparent',
                color: levelFilter === level ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {viewMode === 'loading' ? (
        <LoadingState />
      ) : viewMode === 'error' ? (
        <ErrorState onRetry={() => setViewMode('normal')} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No matching alerts"
          description="Adjust the threshold slider or clear the filter."
          actionLabel="Reset"
          onAction={() => {
            setQuery('');
            setLevelFilter('All');
            setAlertThreshold(30);
          }}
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
            <table className="w-full min-w-[780px] text-left text-[12.5px]">
              <thead
                className="border-b text-[11px] font-medium uppercase tracking-[0.04em]"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-muted)',
                }}
              >
                <tr>
                  <th className={cellPad}>#</th>
                  <th className={cellPad}>Account</th>
                  <th className={cellPad}>Score</th>
                  <th className={cellPad}>Level</th>
                  <th className={cellPad}>Cluster</th>
                  <th className={cellPad}>Retained</th>
                  <th className={cellPad}>7d Volume</th>
                  <th className={cellPad}>Status</th>
                  <th className={`${cellPad} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr
                    key={item.accountId}
                    className="border-b last:border-b-0 transition-colors"
                    style={{ borderColor: 'var(--border-default)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <td className={`tabular-nums ${cellPad}`} style={{ color: 'var(--text-muted)' }}>
                      {item.rank}
                    </td>
                    <td className={cellPad}>
                      <span
                        className="font-mono text-[12px] font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.accountId}
                      </span>
                    </td>
                    <td className={cellPad}>
                      <div className="flex items-center gap-2">
                        <span
                          className="tabular-nums w-6 font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {item.score}
                        </span>
                        <div
                          className="h-1 w-14 overflow-hidden rounded-full"
                          style={{ backgroundColor: 'var(--bg-subtle)' }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${item.score}%`,
                              backgroundColor:
                                item.riskLevel === 'High'
                                  ? '#DC2626'
                                  : item.riskLevel === 'Medium'
                                  ? '#D97706'
                                  : '#059669',
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className={cellPad}>
                      <RiskBadge level={item.riskLevel} compact />
                    </td>
                    <td className={cellPad} style={{ color: 'var(--text-secondary)' }}>
                      {item.communityId}
                    </td>
                    <td
                      className={`tabular-nums ${cellPad}`}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {item.retentionPct.toFixed(1)}%
                    </td>
                    <td
                      className={`tabular-nums font-medium ${cellPad}`}
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {formatCurrency(item.volume7d)}
                    </td>
                    <td className={cellPad}>
                      <DecisionBadge decision={decisions[item.accountId] ?? 'pending'} />
                    </td>
                    <td className={`${cellPad} text-right`}>
                      <button
                        type="button"
                        onClick={() => selectAccount(item.accountId, true)}
                        className="rounded px-2.5 py-1 text-[11.5px] font-medium text-white transition-opacity hover:opacity-90"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        Investigate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
