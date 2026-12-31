import { ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../data/mockData';
import type { AccountAlert } from '../../types/investigation';

function formatElapsed(minutes?: number): string | null {
  if (!minutes) return null;
  if (minutes < 60) return `+${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `+${h}h` : `+${h}h ${m}m`;
}

export function ThreeHopTimeline({ account }: { account: AccountAlert }) {
  return (
    <div
      className="rounded-lg border p-4"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          className="text-[12px] font-semibold uppercase tracking-[0.04em]"
          style={{ color: 'var(--text-primary)' }}
        >
          3-Hop Transaction Timeline
        </h2>
        <span
          className="tabular-nums text-[11px] font-medium"
          style={{
            color: account.cycleWindowHours > 0 ? 'var(--risk-high-text)' : 'var(--text-muted)',
          }}
        >
          {account.cycleWindowHours > 0 ? `Cycle · ${account.cycleWindowHours}h` : 'No closed cycle'}
        </span>
      </div>

      {/* Horizontal chain */}
      <div className="mt-4 overflow-x-auto pb-1">
        <div className="flex min-w-[560px] items-center justify-between gap-2">
          {account.timeline.map((hop, idx) => (
            <div key={hop.step} className="flex flex-1 items-center gap-2">
              <div
                className="min-w-[120px] rounded-md border px-3 py-2.5"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                }}
              >
                <div className="flex items-center justify-between gap-1 text-[10px]">
                  <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                    Hop {hop.step}
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>{hop.dayLabel}</span>
                </div>
                <p
                  className="mt-1.5 font-mono text-[11.5px] font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {hop.fromAccount}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-center px-0.5">
                <span
                  className="tabular-nums text-[11.5px] font-semibold"
                  style={{ color: 'var(--risk-high-text)' }}
                >
                  {formatCurrency(hop.amount)}
                </span>
                <div className="my-0.5 flex items-center" style={{ color: 'var(--risk-high-dot)' }}>
                  <span className="h-[1.5px] w-6 bg-current" />
                  <ArrowRight className="-ml-1.5 h-3 w-3" />
                </div>
                <span className="tabular-nums text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {formatElapsed(hop.deltaMinutes) ?? 'Origin'}
                </span>
              </div>

              {idx === account.timeline.length - 1 && (
                <div
                  className="min-w-[120px] rounded-md border px-3 py-2.5"
                  style={{
                    backgroundColor: 'var(--risk-high-bg)',
                    borderColor: 'var(--risk-high-border)',
                  }}
                >
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span className="font-semibold" style={{ color: 'var(--risk-high-text)' }}>
                      End
                    </span>
                    <span style={{ color: 'var(--risk-high-text)' }}>{hop.dayLabel}</span>
                  </div>
                  <p
                    className="mt-1.5 font-mono text-[11.5px] font-semibold"
                    style={{ color: 'var(--risk-high-text)' }}
                  >
                    {hop.toAccount}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Compact hop table */}
      <div
        className="mt-3 grid grid-cols-1 gap-2 border-t pt-3 sm:grid-cols-3"
        style={{ borderColor: 'var(--border-default)' }}
      >
        {account.timeline.map((hop) => (
          <div
            key={`detail-${hop.step}`}
            className="rounded border px-3 py-2 text-[11px]"
            style={{
              borderColor: 'var(--border-default)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
                Leg {hop.step}
              </span>
              <span
                className="tabular-nums font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {formatCurrency(hop.amount)}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
              {hop.fromAccount} → {hop.toAccount}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
