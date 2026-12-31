import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BENCHMARK_PRAUC_SERIES, FEATURE_GROUPS_SERIES } from '../data/mockData';

export function RiskAnalysisPage() {
  return (
    <div className="mg-fade-in space-y-5">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div
          className="rounded-lg border p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2
              className="text-[13px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              PR-AUC by Model Stage
            </h2>
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Benchmark ref.
            </span>
          </div>

          <div className="mt-4 h-[265px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={BENCHMARK_PRAUC_SERIES}
                margin={{ top: 12, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                  vertical={false}
                />
                <XAxis
                  dataKey="model"
                  tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 1]}
                  tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number) => [value.toFixed(3), 'PR-AUC']}
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid var(--chart-tooltip-border)',
                    backgroundColor: 'var(--chart-tooltip-bg)',
                    color: 'var(--chart-tooltip-text)',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="prAuc" radius={[4, 4, 0, 0]} maxBarSize={56}>
                  {BENCHMARK_PRAUC_SERIES.map((entry, idx) => (
                    <Cell
                      key={entry.model}
                      fill={idx === 2 ? '#3B82F6' : idx === 3 ? '#64748B' : '#93C5FD'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            M3 (+ graph context): 0.878 [95% CI: 0.856, 0.902] · *M4 includes risky features.
          </p>
        </div>

        <div
          className="rounded-lg border p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2
              className="text-[13px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Feature Groups (41 total)
            </h2>
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Illustrative share
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {FEATURE_GROUPS_SERIES.map((grp) => (
              <div key={grp.group} className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                    {grp.group}
                  </span>
                  <span
                    className="tabular-nums text-[11.5px]"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {grp.features} · <strong style={{ color: 'var(--text-primary)' }}>{grp.weight}%</strong>
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${grp.weight * 2.5}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div
            className="mt-6 grid grid-cols-3 gap-3 border-t pt-4 text-center"
            style={{ borderColor: 'var(--border-default)' }}
          >
            {[
              ['3–5', 'Cycle hops'],
              ['96 h', 'Window'],
              ['60 m', 'Tolerance'],
            ].map(([val, lbl]) => (
              <div
                key={lbl}
                className="rounded border py-2.5"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                }}
              >
                <p
                  className="tabular-nums text-[16px] font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {val}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {lbl}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Concise methodology summary */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div
          className="rounded-lg border p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <h3
            className="text-[13px] font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Leakage Guards
          </h3>
          <dl className="mt-3 divide-y text-[12.5px]" style={{ borderColor: 'var(--border-default)' }}>
            {[
              ['Split strategy', 'Time-based (earlier → later days)'],
              ['Excluded columns', 'Format, currency, bank IDs'],
              ['Tail truncation', 'Cut at Day 10'],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between gap-4 py-2.5"
                style={{ borderColor: 'var(--border-default)' }}
              >
                <dt style={{ color: 'var(--text-secondary)' }}>{k}</dt>
                <dd className="font-medium text-right" style={{ color: 'var(--text-primary)' }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div
          className="rounded-lg border p-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-default)',
          }}
        >
          <h3
            className="text-[13px] font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Scope &amp; Limits
          </h3>
          <dl className="mt-3 divide-y text-[12.5px]" style={{ borderColor: 'var(--border-default)' }}>
            {[
              ['Dataset', 'IBM AML HI-Small (synthetic)'],
              ['Benchmark rate', '1.68% enriched vs 0.10% full'],
              ['Backend status', 'Not connected (Phase 1 UI)'],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between gap-4 py-2.5"
                style={{ borderColor: 'var(--border-default)' }}
              >
                <dt style={{ color: 'var(--text-secondary)' }}>{k}</dt>
                <dd className="font-medium text-right" style={{ color: 'var(--text-primary)' }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
