import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { RiskExplanationsPanel } from '../components/investigation/RiskExplanationsPanel';
import { ThreeHopTimeline } from '../components/investigation/ThreeHopTimeline';
import { TransactionNetworkGraph } from '../components/network/TransactionNetworkGraph';
import { RiskBadge } from '../components/ui/RiskBadge';
import { SliderControl } from '../components/ui/SliderControl';
import { useInvestigation } from '../context/InvestigationContext';

export function InvestigationsPage() {
  const {
    filteredAlerts,
    selectedAccount,
    selectAccount,
    alertThreshold,
    setAlertThreshold,
    dampingAlpha,
    setDampingAlpha,
    decisions,
    showToast,
  } = useInvestigation();

  const [copiedAccountId, setCopiedAccountId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const isCopied = copiedAccountId === selectedAccount.accountId;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyAccountId = async () => {
    const valueToCopy = selectedAccount.fullHash;
    let copied = false;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(valueToCopy);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = valueToCopy;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      showToast(`Unable to copy account ID for ${selectedAccount.accountId}.`, 'warning');
      return;
    }

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopiedAccountId(selectedAccount.accountId);
    showToast(`Copied hashed ID for ${selectedAccount.accountId}.`, 'success');
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedAccountId((prev) => (prev === selectedAccount.accountId ? null : prev));
      copyTimerRef.current = null;
    }, 2000);
  };

  return (
    <div className="mg-fade-in grid grid-cols-1 gap-4 xl:grid-cols-12">
      {/* Left queue */}
      <aside className="xl:col-span-3">
        <div
          className="rounded-lg border p-3.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div
            className="flex items-center justify-between border-b pb-2.5"
            style={{ borderColor: 'var(--border-default)' }}
          >
            <h2
              className="text-[12px] font-semibold uppercase tracking-[0.04em]"
              style={{ color: 'var(--text-primary)' }}
            >
              Queue
            </h2>
            <span
              className="tabular-nums text-[11px]"
              style={{ color: 'var(--text-muted)' }}
            >
              {filteredAlerts.length}
            </span>
          </div>

          <div className="mt-2 max-h-[370px] space-y-1 overflow-y-auto pr-0.5">
            {filteredAlerts.map((item) => {
              const isSelected = item.accountId === selectedAccount.accountId;
              const status = decisions[item.accountId];
              return (
                <button
                  key={item.accountId}
                  type="button"
                  onClick={() => selectAccount(item.accountId)}
                  className="flex w-full items-center justify-between rounded-md border px-2.5 py-2 text-left transition-colors"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                    borderColor: isSelected ? 'var(--accent-soft-border)' : 'transparent',
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="tabular-nums text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {item.rank}
                      </span>
                      <span
                        className="truncate font-mono text-[12px] font-semibold"
                        style={{
                          color: isSelected ? 'var(--accent-soft-text)' : 'var(--text-primary)',
                        }}
                      >
                        {item.accountId}
                      </span>
                    </div>
                    {status === 'confirmed_fraud' && (
                      <span
                        className="text-[10px] font-medium"
                        style={{ color: 'var(--risk-high-text)' }}
                      >
                        Confirmed
                      </span>
                    )}
                    {status === 'dismissed_monitor' && (
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        Monitoring
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="tabular-nums text-[12px] font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.score}
                    </span>
                    <RiskBadge level={item.riskLevel} compact />
                  </div>
                </button>
              );
            })}
            {filteredAlerts.length === 0 && (
              <p
                className="py-6 text-center text-[11.5px]"
                style={{ color: 'var(--text-muted)' }}
              >
                No accounts ≥ {alertThreshold}
              </p>
            )}
          </div>

          <div
            className="mt-4 space-y-4 border-t pt-4"
            style={{ borderColor: 'var(--border-default)' }}
          >
            <SliderControl
              id="inv-threshold"
              label="Alert threshold"
              value={alertThreshold}
              min={20}
              max={95}
              step={1}
              displayValue={`≥ ${alertThreshold}`}
              leftHint="More"
              rightHint="Fewer"
              onChange={setAlertThreshold}
            />
            <SliderControl
              id="inv-alpha"
              label="Damping (α)"
              value={dampingAlpha}
              min={0}
              max={1}
              step={0.05}
              displayValue={dampingAlpha.toFixed(2)}
              leftHint="0.0"
              rightHint="1.0"
              onChange={setDampingAlpha}
            />
          </div>
        </div>
      </aside>

      {/* Center selected account + graph + timeline */}
      <section className="flex flex-col gap-4 xl:col-span-6">
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-[11px] font-semibold uppercase tracking-[0.04em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Selected Account
              </span>
              <span
                className="tabular-nums text-[11px] font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Score {selectedAccount.score}
              </span>
              <RiskBadge level={selectedAccount.riskLevel} compact />
            </div>
            <div className="mt-1 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
              <span
                className="font-mono text-[14px] font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {selectedAccount.accountId}
              </span>
              <span
                className="truncate font-mono text-[11px] select-all"
                style={{ color: 'var(--text-muted)' }}
                title={selectedAccount.fullHash}
              >
                {selectedAccount.fullHash}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyAccountId}
            aria-label={
              isCopied
                ? `Copied hashed account ID for ${selectedAccount.accountId}`
                : `Copy hashed account ID for ${selectedAccount.accountId}`
            }
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors hover:opacity-90"
            style={{
              backgroundColor: isCopied ? 'var(--risk-low-bg)' : 'var(--bg-subtle)',
              borderColor: isCopied ? 'var(--risk-low-border)' : 'var(--border-default)',
              color: isCopied ? 'var(--risk-low-text)' : 'var(--text-primary)',
            }}
          >
            {isCopied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Account ID</span>
              </>
            )}
          </button>
        </div>

        <TransactionNetworkGraph account={selectedAccount} height={415} />
        <ThreeHopTimeline account={selectedAccount} />
      </section>

      {/* Right explanations + disposition */}
      <section className="xl:col-span-3">
        <RiskExplanationsPanel account={selectedAccount} />
      </section>
    </div>
  );
}
