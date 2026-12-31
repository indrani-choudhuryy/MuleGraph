import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Loading records…' }: { label?: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-lg border px-6 py-14 text-center"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--accent)' }} />
      <p className="mt-3 text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
        {label}
      </p>
      <div className="mt-5 w-full max-w-sm space-y-2">
        <div
          className="h-2.5 w-full animate-pulse rounded"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        />
        <div
          className="h-2.5 w-4/5 animate-pulse rounded"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-14 text-center"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-strong)',
      }}
    >
      <Inbox className="h-5 w-5" style={{ color: 'var(--text-muted)' }} />
      <h3 className="mt-3 text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-[12px]" style={{ color: 'var(--text-secondary)' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-md px-3 py-1.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load view',
  description = 'Mock error state preview for future API handling.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-lg border px-6 py-12 text-center"
      style={{
        backgroundColor: 'var(--risk-high-bg)',
        borderColor: 'var(--risk-high-border)',
      }}
    >
      <AlertTriangle className="h-5 w-5" style={{ color: 'var(--risk-high-dot)' }} />
      <h3 className="mt-3 text-[13px] font-semibold" style={{ color: 'var(--risk-high-text)' }}>
        {title}
      </h3>
      <p className="mt-1 max-w-md text-[12px]" style={{ color: 'var(--text-secondary)' }}>
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12px] font-medium transition-opacity hover:opacity-90"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--risk-high-border)',
            color: 'var(--risk-high-text)',
          }}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
