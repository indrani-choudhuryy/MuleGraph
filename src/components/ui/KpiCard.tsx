interface KpiCardProps {
  label: string;
  value: string;
  meta?: string;
  metaTone?: 'neutral' | 'positive' | 'caution' | 'alert';
}

export function KpiCard({
  label,
  value,
  meta,
  metaTone = 'neutral',
}: KpiCardProps) {
  const toneColor: Record<string, string> = {
    neutral: 'var(--text-muted)',
    positive: 'var(--risk-low-text)',
    caution: 'var(--risk-med-text)',
    alert: 'var(--risk-high-text)',
  };

  return (
    <div
      className="rounded-lg border px-5 py-4 transition-colors"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      <p
        className="text-[11px] font-medium uppercase tracking-[0.05em]"
        style={{ color: 'var(--text-muted)' }}
      >
        {label}
      </p>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <p
          className="tabular-nums text-[26px] font-semibold leading-none tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {value}
        </p>
        {meta && (
          <span
            className="tabular-nums text-[11.5px] font-medium"
            style={{ color: toneColor[metaTone] }}
          >
            {meta}
          </span>
        )}
      </div>
    </div>
  );
}
