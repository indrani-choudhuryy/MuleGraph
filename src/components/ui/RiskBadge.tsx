import type { CaseDecision, RiskLevel } from '../../types/investigation';

export function RiskBadge({
  level,
  compact = false,
}: {
  level: RiskLevel;
  compact?: boolean;
}) {
  const styles: Record<RiskLevel, { bg: string; color: string; border: string; dot: string }> = {
    High: {
      bg: 'var(--risk-high-bg)',
      color: 'var(--risk-high-text)',
      border: 'var(--risk-high-border)',
      dot: 'var(--risk-high-dot)',
    },
    Medium: {
      bg: 'var(--risk-med-bg)',
      color: 'var(--risk-med-text)',
      border: 'var(--risk-med-border)',
      dot: 'var(--risk-med-dot)',
    },
    Low: {
      bg: 'var(--risk-low-bg)',
      color: 'var(--risk-low-text)',
      border: 'var(--risk-low-border)',
      dot: 'var(--risk-low-dot)',
    },
  };

  const s = styles[level];

  return (
    <span
      className={`inline-flex items-center rounded border font-medium ${
        compact ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[11.5px]'
      }`}
      style={{ backgroundColor: s.bg, color: s.color, borderColor: s.border }}
    >
      <span
        className="mr-1.5 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: s.dot }}
      />
      {level}
    </span>
  );
}

export function DecisionBadge({ decision }: { decision: CaseDecision }) {
  if (decision === 'confirmed_fraud') {
    return (
      <span
        className="inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium"
        style={{
          backgroundColor: 'var(--risk-high-bg)',
          color: 'var(--risk-high-text)',
          borderColor: 'var(--risk-high-border)',
        }}
      >
        Confirmed Fraud
      </span>
    );
  }
  if (decision === 'dismissed_monitor') {
    return (
      <span
        className="inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          color: 'var(--text-secondary)',
          borderColor: 'var(--border-default)',
        }}
      >
        Monitoring
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium"
      style={{
        backgroundColor: 'var(--accent-soft)',
        color: 'var(--accent-soft-text)',
        borderColor: 'var(--accent-soft-border)',
      }}
    >
      In Review
    </span>
  );
}
