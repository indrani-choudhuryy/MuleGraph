import { useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { useInvestigation } from '../../context/InvestigationContext';
import { formatCurrency } from '../../data/mockData';
import type { AccountAlert, GraphNode } from '../../types/investigation';

interface TransactionNetworkGraphProps {
  account: AccountAlert;
  height?: number;
  interactiveSwitch?: boolean;
}

export function TransactionNetworkGraph({
  account,
  height = 410,
  interactiveSwitch = true,
}: TransactionNetworkGraphProps) {
  const {
    dampingAlpha,
    decisions,
    getEffectiveNeighbourScore,
    accounts,
    selectAccount,
    settings,
  } = useInvestigation();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [showCycleOnly, setShowCycleOnly] = useState(false);
  const [highlightCycles, setHighlightCycles] = useState(settings.autoHighlightCycles);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [focusedNodeId, setFocusedNodeId] = useState<string>(account.accountId);
  const [offsets, setOffsets] = useState<Record<string, { dx: number; dy: number }>>({});
  const [dragging, setDragging] = useState<{
    id: string;
    startX: number;
    startY: number;
    origDx: number;
    origDy: number;
  } | null>(null);

  const decision = decisions[account.accountId] ?? 'pending';

  const positionedNodes = useMemo(() => {
    return account.nodes.map((node) => {
      const off = offsets[node.id] ?? { dx: 0, dy: 0 };
      const propagation = getEffectiveNeighbourScore(
        account,
        node.id,
        node.baseScore,
        node.hopDistance
      );
      return {
        ...node,
        px: node.x + off.dx,
        py: node.y + off.dy,
        effectiveScore: propagation.effectiveScore,
        elevatedByPropagation: propagation.elevatedByPropagation,
      };
    });
  }, [account, offsets, getEffectiveNeighbourScore, dampingAlpha, decision]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, (typeof positionedNodes)[number]>();
    for (const n of positionedNodes) map.set(n.id, n);
    return map;
  }, [positionedNodes]);

  const visibleEdges = useMemo(() => {
    return showCycleOnly ? account.edges.filter((e) => e.isCyclePath) : account.edges;
  }, [account.edges, showCycleOnly]);

  const inspectedNode =
    nodeMap.get(hoveredNodeId ?? focusedNodeId) ?? nodeMap.get(account.accountId) ?? positionedNodes[0];

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 740 / zoom / rect.width;
    const scaleY = 430 / zoom / rect.height;
    setOffsets((prev) => ({
      ...prev,
      [dragging.id]: {
        dx: dragging.origDx + (e.clientX - dragging.startX) * scaleX,
        dy: dragging.origDy + (e.clientY - dragging.startY) * scaleY,
      },
    }));
  };

  const resetView = () => {
    setOffsets({});
    setZoom(1);
    setShowCycleOnly(false);
    setFocusedNodeId(account.accountId);
  };

  const getNodeColors = (node: GraphNode & { elevatedByPropagation: boolean }) => {
    if (node.id === account.accountId) {
      return {
        fill: '#DC2626',
        ring: 'rgba(220, 38, 38, 0.28)',
        stroke: '#991B1B',
        text: '#FFFFFF',
        subText: '#FEE2E2',
      };
    }
    if (node.elevatedByPropagation) {
      return {
        fill: '#EA580C',
        ring: 'rgba(234, 88, 12, 0.28)',
        stroke: '#C2410C',
        text: '#FFFFFF',
        subText: '#FFEDD5',
      };
    }
    return {
      fill: '#64748B',
      ring: 'rgba(100, 116, 139, 0.25)',
      stroke: '#475569',
      text: '#FFFFFF',
      subText: '#E2E8F0',
    };
  };

  const viewWidth = 740 / zoom;
  const viewHeight = 430 / zoom;
  const viewX = (740 - viewWidth) / 2;
  const viewY = (430 - viewHeight) / 2;

  const canSwitchToInspected =
    interactiveSwitch &&
    inspectedNode &&
    inspectedNode.id !== account.accountId &&
    accounts.some((a) => a.accountId === inspectedNode.id);

  return (
    <div
      className="flex flex-col overflow-hidden rounded-lg border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-default)',
      }}
    >
      {/* Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
        style={{ borderColor: 'var(--border-default)' }}
      >
        <div className="flex items-center gap-2.5">
          <h2
            className="text-[12px] font-semibold uppercase tracking-[0.04em]"
            style={{ color: 'var(--text-primary)' }}
          >
            2-Hop Network · {account.accountId}
          </h2>
          {decision === 'confirmed_fraud' && (
            <span
              className="tabular-nums rounded border px-1.5 py-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: 'var(--risk-med-bg)',
                borderColor: 'var(--risk-med-border)',
                color: 'var(--risk-med-text)',
              }}
            >
              α = {dampingAlpha.toFixed(2)} active
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setHighlightCycles((v) => !v)}
            className="rounded border px-2.5 py-1 text-[11px] font-medium transition-colors"
            style={{
              backgroundColor: highlightCycles ? 'var(--risk-high-bg)' : 'var(--bg-surface)',
              borderColor: highlightCycles ? 'var(--risk-high-border)' : 'var(--border-default)',
              color: highlightCycles ? 'var(--risk-high-text)' : 'var(--text-secondary)',
            }}
          >
            Cycle path
          </button>
          <button
            type="button"
            onClick={() => setShowCycleOnly((v) => !v)}
            className="rounded border px-2.5 py-1 text-[11px] font-medium transition-colors"
            style={{
              backgroundColor: showCycleOnly ? 'var(--accent-soft)' : 'var(--bg-surface)',
              borderColor: showCycleOnly ? 'var(--accent-soft-border)' : 'var(--border-default)',
              color: showCycleOnly ? 'var(--accent-soft-text)' : 'var(--text-secondary)',
            }}
          >
            {showCycleOnly ? 'Cycle only' : 'All hops'}
          </button>
          <div
            className="ml-1 flex items-center rounded border p-0.5"
            style={{
              borderColor: 'var(--border-default)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
              className="rounded p-1 transition-colors hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Zoom out"
            >
              <Minimize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
              className="rounded p-1 transition-colors hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Zoom in"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetView}
              className="rounded p-1 transition-colors hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
              aria-label="Reset layout"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div
        className="relative"
        style={{
          backgroundColor: 'var(--bg-surface)',
          backgroundImage: 'radial-gradient(var(--graph-dot) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`${viewX} ${viewY} ${viewWidth} ${viewHeight}`}
          className="w-full select-none"
          style={{ height }}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDragging(null)}
          onPointerLeave={() => setDragging(null)}
        >
          <defs>
            <marker
              id={`arrow-normal-${account.accountId}`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--graph-edge)" />
            </marker>
            <marker
              id={`arrow-cycle-${account.accountId}`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 9.5 5 L 0 9 z" fill="var(--graph-cycle)" />
            </marker>
          </defs>

          {visibleEdges.map((edge) => {
            const src = nodeMap.get(edge.source);
            const dst = nodeMap.get(edge.target);
            if (!src || !dst) return null;

            const isCycle = edge.isCyclePath && highlightCycles;
            const dx = dst.px - src.px;
            const dy = dst.py - src.py;
            const dist = Math.hypot(dx, dy) || 1;
            const ux = dx / dist;
            const uy = dy / dist;

            const srcRadius = src.id === account.accountId ? 32 : src.elevatedByPropagation ? 26 : 20;
            const dstRadius = dst.id === account.accountId ? 32 : dst.elevatedByPropagation ? 26 : 20;

            const x1 = src.px + ux * srcRadius;
            const y1 = src.py + uy * srcRadius;
            const x2 = dst.px - ux * (dstRadius + 4);
            const y2 = dst.py - uy * (dstRadius + 4);

            const nx = -uy;
            const ny = ux;
            const curve = isCycle ? 22 : 0;
            const cx = (x1 + x2) / 2 + nx * curve;
            const cy = (y1 + y2) / 2 + ny * curve;

            const pathD = isCycle
              ? `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`
              : `M ${x1} ${y1} L ${x2} ${y2}`;

            const labelX = isCycle ? (x1 + 2 * cx + x2) / 4 : (x1 + x2) / 2;
            const labelY = isCycle ? (y1 + 2 * cy + y2) / 4 - 4 : (y1 + y2) / 2 - 4;

            return (
              <g key={edge.id}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={isCycle ? 'var(--graph-cycle)' : 'var(--graph-edge)'}
                  strokeWidth={isCycle ? 2.2 : 1.3}
                  strokeOpacity={isCycle ? 0.92 : 0.6}
                  markerEnd={
                    isCycle
                      ? `url(#arrow-cycle-${account.accountId})`
                      : `url(#arrow-normal-${account.accountId})`
                  }
                />
                {isCycle && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={-26}
                      y={-10}
                      width={52}
                      height={17}
                      rx={4}
                      fill="var(--graph-edge-label-bg)"
                      stroke="var(--graph-edge-label-border)"
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      y={1.5}
                      fontSize={10}
                      fontWeight={600}
                      fill="var(--graph-edge-label-text)"
                      className="tabular-nums"
                    >
                      {edge.amount.toLocaleString()}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {positionedNodes.map((node) => {
            const colors = getNodeColors(node);
            const isSelected = node.id === account.accountId;
            const radius = isSelected ? 30 : node.elevatedByPropagation ? 24 : 18;
            const isFocused = hoveredNodeId === node.id || focusedNodeId === node.id;

            return (
              <g
                key={node.id}
                transform={`translate(${node.px}, ${node.py})`}
                className="cursor-grab active:cursor-grabbing"
                onPointerEnter={() => setHoveredNodeId(node.id)}
                onPointerLeave={() => setHoveredNodeId(null)}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setFocusedNodeId(node.id);
                  const off = offsets[node.id] ?? { dx: 0, dy: 0 };
                  setDragging({
                    id: node.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origDx: off.dx,
                    origDy: off.dy,
                  });
                }}
              >
                {(isSelected || node.elevatedByPropagation || isFocused) && (
                  <circle
                    r={radius + (isSelected ? 6 : 4)}
                    fill="none"
                    stroke={isFocused && !isSelected ? 'var(--accent)' : colors.ring}
                    strokeWidth={isFocused ? 2 : 3}
                  />
                )}
                <circle r={radius} fill={colors.fill} stroke={colors.stroke} strokeWidth={1.25} />
                {radius >= 23 ? (
                  <>
                    <text
                      textAnchor="middle"
                      y={-1}
                      fontSize={isSelected ? 9.5 : 8.8}
                      fontWeight={600}
                      fill={colors.text}
                    >
                      {node.shortLabel.slice(0, 7)}…
                    </text>
                    <text
                      textAnchor="middle"
                      y={10.5}
                      fontSize={8.5}
                      fontWeight={500}
                      fill={colors.subText}
                      className="tabular-nums"
                    >
                      {node.effectiveScore}
                    </text>
                  </>
                ) : (
                  <text
                    textAnchor="middle"
                    y={radius + 13}
                    fontSize={9.2}
                    fontWeight={500}
                    fill="var(--graph-node-text)"
                  >
                    {node.shortLabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {inspectedNode && (
          <div
            className="absolute bottom-3 left-3 max-w-[235px] rounded-md border p-2.5 shadow-sm backdrop-blur-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono text-[11.5px] font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {inspectedNode.id}
              </span>
              <span
                className="tabular-nums text-[10px] font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                Hop {inspectedNode.hopDistance}
              </span>
            </div>
            <div
              className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span>
                Score{' '}
                <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {inspectedNode.effectiveScore}
                </strong>
              </span>
              <span>
                Vol{' '}
                <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {formatCurrency(inspectedNode.totalVolume)}
                </strong>
              </span>
              <span>
                Ret{' '}
                <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>
                  {Math.round(inspectedNode.retentionRatio * 100)}%
                </strong>
              </span>
              <span>
                <strong style={{ color: 'var(--text-primary)' }}>
                  {inspectedNode.communityId}
                </strong>
              </span>
            </div>
            {canSwitchToInspected && (
              <button
                type="button"
                onClick={() => selectAccount(inspectedNode.id)}
                className="mt-2 w-full rounded px-2 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Focus {inspectedNode.id}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Legend */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5 text-[11px]"
        style={{
          borderColor: 'var(--border-default)',
          backgroundColor: 'var(--bg-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#EA580C]" />
            Elevated
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#64748B]" />
            Ordinary
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3.5 rounded-full bg-[#DC2626]" />
            Cycle edge
          </span>
        </div>
        <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
          α = {dampingAlpha.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
