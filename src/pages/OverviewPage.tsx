import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiCard } from '../components/ui/KpiCard';
import { DecisionBadge, RiskBadge } from '../components/ui/RiskBadge';
import { SliderControl } from '../components/ui/SliderControl';
import { useInvestigation } from '../context/InvestigationContext';
import {
  ALERT_VOLUME_SERIES,
  RISK_DISTRIBUTION_SERIES,
  formatCurrency,
} from '../data/mockData';

export function OverviewPage() {
  const {
    accounts,
    filteredAlerts,
    alertThreshold,
    setAlertThreshold,
    dampingAlpha,
    setDampingAlpha,
    decisions,
    selectAccount,
    setActivePage,
  } = useInvestigation();

  const highCount = filteredAlerts.filter((a) => a.riskLevel === 'High').length;
  const confirmedCount = Object.values(decisions).filter((d) => d === 'confirmed_fraud').length;
  const totalExposure = filteredAlerts.reduce((sum, a) => sum + a.volume7d, 0);

  return (
    <div className="mg-fade-in space-y-5">
      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Flagged Accounts"
          value={String(filteredAlerts.length)}
          meta={`${highCount} High · /${accounts.length}`}
          metaTone="alert"
        />
        <KpiCard
          label="7d Exposure"
          value={formatCurrency(totalExposure)}
          meta={`≥ ${alertThreshold}`}
          metaTone="neutral"
        />
        <KpiCard
          label="Active Cycles"
          value="3"
          meta="≤ 96h"
          metaTone="caution"
        />
        <KpiCard
          label="Confirmed Cases"
          value={String(confirmedCount)}
          meta={`α ${dampingAlpha.toFixed(2)}`}
          metaTone="positive"
        />
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div
          className="rounded-lg border p-5 xl:col-span-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              className="text-[13px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              7-Day Alert Volume
            </h2>
            <div
              className="flex items-center gap-4 text-[11px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#DC2626]" /> High
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D97706]" /> Medium
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#3B82F6]" /> Low
              </span>
            </div>
          </div>

          <div className="mt-4 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={ALERT_VOLUME_SERIES}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid var(--chart-tooltip-border)',
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    color: 'var(--chart-tooltip-text)',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="low"
                  name="Low"
                  stroke="#3B82F6"
                  strokeWidth={1.75}
                  fill="#3B82F6"
                  fillOpacity={0.08}
                />
                <Area
                  type="monotone"
                  dataKey="medium"
                  name="Medium"
                  stroke="#D97706"
                  strokeWidth={1.75}
                  fill="#D97706"
                  fillOpacity={0.08}
                />
                <Area
                  type="monotone"
                  dataKey="high"
                  name="High"
                  stroke="#DC2626"
                  strokeWidth={2}
                  fill="#DC2626"
                  fillOpacity={0.1}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div
          className="flex flex-col justify-between gap-5 rounded-lg border p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div>
            <h2
              className="text-[13px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Score Distribution
            </h2>
            <div className="mt-4 h-[145px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={RISK_DISTRIBUTION_SERIES}
                  margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--chart-grid)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="band"
                    tick={{ fill: 'var(--chart-axis)', fontSize: 10.5 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: 'var(--chart-axis)', fontSize: 10.5 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 6,
                      border: '1px solid var(--chart-tooltip-border)',
                      backgroundColor: 'var(--chart-tooltip-bg)',
                      color: 'var(--chart-tooltip-text)',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" name="Accounts" radius={[4, 4, 0, 0]}>
                    {RISK_DISTRIBUTION_SERIES.map((entry) => (
                      <Cell
                        key={entry.band}
                        fill={
                          entry.level === 'High'
                            ? '#DC2626'
                            : entry.level === 'Medium'
                            ? '#D97706'
                            : '#059669'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div
            className="space-y-4 border-t pt-4"
            style={{ borderColor: 'var(--border-default)' }}
          >
            <SliderControl
              id="overview-threshold"
              label="Alert threshold"
              value={alertThreshold}
              min={20}
              max={95}
              step={1}
              displayValue={`≥ ${alertThreshold}`}
              leftHint="More"
              centerHint={`${filteredAlerts.length} shown`}
              rightHint="Fewer"
              onChange={setAlertThreshold}
            />
            <SliderControl
              id="overview-alpha"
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
      </div>

      {/* Priority Queue */}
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
            Top Ranked Accounts
          </h2>
          <button
            type="button"
            onClick={() => setActivePage('alerts')}
            className="text-[12px] font-medium hover:underline"
            style={{ color: 'var(--accent)' }}
          >
            View all
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-[12.5px]">
            <thead
              className="border-b text-[11px] font-medium uppercase tracking-[0.04em]"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-muted)',
              }}
            >
              <tr>
                <th className="px-5 py-2.5">#</th>
                <th className="px-5 py-2.5">Account</th>
                <th className="px-5 py-2.5">Score</th>
                <th className="px-5 py-2.5">Level</th>
                <th className="px-5 py-2.5">Cycle</th>
                <th className="px-5 py-2.5">Status</th>
                <th className="px-5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
              {filteredAlerts.slice(0, 5).map((item) => (
                <tr
                  key={item.accountId}
                  className="transition-colors"
                  style={{ borderColor: 'var(--border-default)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <td className="tabular-nums px-5 py-2.5" style={{ color: 'var(--text-muted)' }}>
                    {item.rank}
                  </td>
                  <td
                    className="px-5 py-2.5 font-mono text-[12px] font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.accountId}
                  </td>
                  <td
                    className="tabular-nums px-5 py-2.5 font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.score}
                  </td>
                  <td className="px-5 py-2.5">
                    <RiskBadge level={item.riskLevel} compact />
                  </td>
                  <td
                    className="tabular-nums px-5 py-2.5 text-[12px]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.cycleHops > 0
                      ? `${item.cycleHops}h · ${item.cycleWindowHours}h`
                      : '—'}
                  </td>
                  <td className="px-5 py-2.5">
                    <DecisionBadge decision={decisions[item.accountId] ?? 'pending'} />
                  </td>
                  <td className="px-5 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => selectAccount(item.accountId, true)}
                      className="rounded border px-2.5 py-1 text-[11.5px] font-medium transition-colors"
                      style={{
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                        backgroundColor: 'var(--bg-surface)',
                      }}
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
              {filteredAlerts.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-8 text-center text-[12px]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    No accounts ≥ {alertThreshold}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
