import { TransactionNetworkGraph } from '../components/network/TransactionNetworkGraph';
import { RiskBadge } from '../components/ui/RiskBadge';
import { SliderControl } from '../components/ui/SliderControl';
import { useInvestigation } from '../context/InvestigationContext';
import { formatCurrency } from '../data/mockData';

export function TransactionNetworkPage() {
  const {
    accounts,
    selectedAccount,
    selectAccount,
    dampingAlpha,
    setDampingAlpha,
    getEffectiveNeighbourScore,
  } = useInvestigation();

  return (
    <div className="mg-fade-in space-y-5">
      <div
        className="grid grid-cols-1 gap-5 rounded-lg border p-4 lg:grid-cols-12"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="lg:col-span-7">
          <span
            className="text-[11px] font-medium uppercase tracking-[0.04em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Focus Account
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {accounts.slice(0, 6).map((acc) => {
              const active = acc.accountId === selectedAccount.accountId;
              return (
                <button
                  key={acc.accountId}
                  type="button"
                  onClick={() => selectAccount(acc.accountId)}
                  className="inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[11.5px] font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                    borderColor: active ? 'var(--accent)' : 'var(--border-default)',
                    color: active ? '#FFFFFF' : 'var(--text-primary)',
                  }}
                >
                  {acc.accountId}
                  <span
                    className="tabular-nums text-[10.5px]"
                    style={{
                      color: active ? 'rgba(255,255,255,0.85)' : 'var(--text-muted)',
                    }}
                  >
                    {acc.score}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="lg:col-span-5">
          <SliderControl
            id="network-alpha"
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
      </div>

      <TransactionNetworkGraph account={selectedAccount} height={490} />

      <div
        className="overflow-hidden rounded-lg border"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-3"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <h2
            className="text-[13px] font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Subgraph Nodes ({selectedAccount.nodes.length})
          </h2>
          <RiskBadge level={selectedAccount.riskLevel} compact />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-[12px]">
            <thead
              className="border-b text-[11px] font-medium uppercase tracking-[0.04em]"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-muted)',
              }}
            >
              <tr>
                <th className="px-5 py-2.5">Account</th>
                <th className="px-5 py-2.5">Role</th>
                <th className="px-5 py-2.5">Hop</th>
                <th className="px-5 py-2.5">Base → Preview</th>
                <th className="px-5 py-2.5">In / Out</th>
                <th className="px-5 py-2.5">Cluster</th>
                <th className="px-5 py-2.5 text-right">Volume</th>
              </tr>
            </thead>
            <tbody>
              {selectedAccount.nodes.map((node) => {
                const { effectiveScore, elevatedByPropagation } = getEffectiveNeighbourScore(
                  selectedAccount,
                  node.id,
                  node.baseScore,
                  node.hopDistance
                );
                const isSelected = node.id === selectedAccount.accountId;
                const roleLabel = isSelected
                  ? 'Selected'
                  : elevatedByPropagation
                  ? 'Elevated'
                  : 'Ordinary';
                return (
                  <tr
                    key={node.id}
                    className="border-b last:border-b-0 transition-colors"
                    style={{ borderColor: 'var(--border-default)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <td
                      className="px-5 py-2.5 font-mono font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {node.id}
                    </td>
                    <td
                      className="px-5 py-2.5 font-medium"
                      style={{
                        color: isSelected
                          ? 'var(--risk-high-text)'
                          : elevatedByPropagation
                          ? 'var(--risk-med-text)'
                          : 'var(--text-secondary)',
                      }}
                    >
                      {roleLabel}
                    </td>
                    <td
                      className="tabular-nums px-5 py-2.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {node.hopDistance}
                    </td>
                    <td
                      className="tabular-nums px-5 py-2.5 font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {node.baseScore} →{' '}
                      <span
                        style={{
                          color:
                            effectiveScore > node.baseScore
                              ? 'var(--risk-med-text)'
                              : 'var(--text-primary)',
                        }}
                      >
                        {effectiveScore}
                      </span>
                    </td>
                    <td
                      className="tabular-nums px-5 py-2.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {node.inDegree} / {node.outDegree}
                    </td>
                    <td className="px-5 py-2.5" style={{ color: 'var(--text-secondary)' }}>
                      {node.communityId}
                    </td>
                    <td
                      className="tabular-nums px-5 py-2.5 text-right font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {formatCurrency(node.totalVolume)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
