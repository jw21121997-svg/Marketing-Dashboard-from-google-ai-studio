import React, { useState, useRef, useEffect } from 'react';
import { DashboardData } from '../../types';

interface SpendChartProps {
  data: DashboardData;
}

export default function SpendChart({ data }: SpendChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 260 });
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Monitor container dimensions for genuine fluid responsiveness
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      setDimensions({
        width: Math.max(width, 300),
        height: 260,
      });
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const metaTrend = data.platforms.meta.trend;
  const googleTrend = data.platforms.google.trend;
  const linkedinTrend = data.platforms.linkedin.trend;
  const dataLength = metaTrend.length;

  // Compile total daily spend
  const totalDailyTrend = metaTrend.map((v, i) => v + (googleTrend[i] || 0) + (linkedinTrend[i] || 0));

  // Find scale ceilings
  const maxSpend = Math.max(...totalDailyTrend, 100);
  const minSpend = Math.min(...totalDailyTrend) * 0.9;
  const span = maxSpend - minSpend || 1;

  const padding = { top: 20, right: 20, bottom: 30, left: 55 };
  const graphWidth = dimensions.width - padding.left - padding.right;
  const graphHeight = dimensions.height - padding.top - padding.bottom;

  // Help position values on coordinates
  const getX = (index: number) => padding.left + (index / (dataLength - 1)) * graphWidth;
  const getY = (value: number) => padding.top + graphHeight - ((value - minSpend) / span) * graphHeight;

  // Build nice grid markers
  const gridSteps = 4;
  const gridYValues = Array.from({ length: gridSteps + 1 }, (_, i) => minSpend + (span * i) / gridSteps);

  // Generate SVG path for cumulative spend line
  const buildSmoothPath = (trend: number[]) => {
    if (trend.length === 0) return '';
    return trend.reduce((path, val, idx) => {
      const x = getX(idx);
      const y = getY(val);
      if (idx === 0) return `M ${x} ${y}`;
      
      const prevX = getX(idx - 1);
      const prevY = getY(trend[idx - 1]);
      const cpX1 = prevX + (x - prevX) / 2;
      const cpY1 = prevY;
      const cpX2 = prevX + (x - prevX) / 2;
      const cpY2 = y;
      
      return `${path} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x} ${y}`;
    }, '');
  };

  const linePath = buildSmoothPath(totalDailyTrend);

  // Generate closed area path for bottom gradient
  const areaPath = linePath ? `${linePath} L ${getX(dataLength - 1)} ${padding.top + graphHeight} L ${getX(0)} ${padding.top + graphHeight} Z` : '';

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (!containerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left - padding.left;
    
    // Find closest index
    const percent = mouseX / graphWidth;
    let idx = Math.round(percent * (dataLength - 1));
    idx = Math.max(0, Math.min(dataLength - 1, idx));
    
    setHoverIndex(idx);
    setTooltipPos({
      x: getX(idx) + rect.left,
      y: getY(totalDailyTrend[idx]) + rect.top - 120,
    });
  };

  return (
    <div id="spend-chart-wrapper" className="bg-[#0c0c0e]/60 border border-white/5 rounded-xl p-6 shadow-sm" ref={containerRef}>
      <div id="chart-header" className="flex items-center justify-between mb-5">
        <div>
          <h3 id="chart-title" className="text-sm font-semibold text-zinc-100">Aggregate Daily Ad Spend</h3>
          <p id="chart-subtitle" className="text-xs text-zinc-500">Total continuous marketing outlay across Meta, Google, and LinkedIn (Last 14 Days)</p>
        </div>
        <div id="chart-legends" className="flex gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 border border-indigo-400/30" />
            <span>Combined Outlay</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-500">
            <span className="w-2.5 h-0.5 bg-dashed bg-zinc-700 block" />
            <span>Avg CPA Target</span>
          </div>
        </div>
      </div>

      <div id="chart-body" className="relative w-full h-[260px]">
        {/* Render Interactive SVG */}
        <svg
          id="spend-chart-svg"
          width={dimensions.width}
          height={dimensions.height}
          className="overflow-visible select-none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIndex(null)}
        >
          {/* Define gradients */}
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
            </linearGradient>
            <filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#6366f1" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Draw horizontal grid guides */}
          {gridYValues.map((val, idx) => {
            const y = getY(val);
            return (
              <g key={`grid-${idx}`} id={`grid-line-group-${idx}`}>
                <line
                  id={`grid-horizontal-${idx}`}
                  x1={padding.left}
                  y1={y}
                  x2={dimensions.width - padding.right}
                  y2={y}
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth={1}
                />
                <text
                  id={`grid-label-${idx}`}
                  x={padding.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="font-mono text-[9px] fill-zinc-500 font-semibold"
                >
                  ${Math.round(val).toLocaleString()}
                </text>
              </g>
            );
          })}

          {/* Draw under-curve area path */}
          {areaPath && (
            <path id="graph-area-gradient" d={areaPath} fill="url(#chartGradient)" />
          )}

          {/* Draw cumulative spend trend curve line */}
          {linePath && (
            <path
              id="graph-line-curve"
              d={linePath}
              fill="none"
              stroke="#6366f1"
              strokeWidth={2.5}
              className="transition-all duration-300"
              filter="url(#glow)"
            />
          )}

          {/* Highlight hover vertical marker axis */}
          {hoverIndex !== null && (
            <line
              id="hover-vertical-indicator"
              x1={getX(hoverIndex)}
              y1={padding.top}
              x2={getX(hoverIndex)}
              y2={padding.top + graphHeight}
              stroke="rgba(255, 255, 255, 0.15)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          )}

          {/* Plot Data points */}
          {totalDailyTrend.map((val, idx) => {
            const x = getX(idx);
            const y = getY(val);
            const isHovered = hoverIndex === idx;

            return (
              <circle
                key={`dot-${idx}`}
                id={`trend-dot-${idx}`}
                cx={x}
                cy={y}
                r={isHovered ? 5 : 3}
                fill={isHovered ? '#ffffff' : '#6366f1'}
                stroke="#6366f1"
                strokeWidth={isHovered ? 2.5 : 1.2}
                className="transition-all duration-150 cursor-pointer"
              />
            );
          })}

          {/* Y-Axis Line */}
          <line
            id="chart-axis-y"
            x1={padding.left}
            y1={padding.top}
            x2={padding.left}
            y2={padding.top + graphHeight}
            stroke="rgba(255, 255, 255, 0.08)"
          />

          {/* X-Axis Labels (Day 1 - Day 14) */}
          {Array.from({ length: dataLength }).map((_, idx) => {
            if (idx % 2 !== 0 && idx !== dataLength - 1) return null; // Show every alternate day for spacing
            const x = getX(idx);
            return (
              <text
                key={`lbl-${idx}`}
                id={`axis-x-label-${idx}`}
                x={x}
                y={dimensions.height - 8}
                textAnchor="middle"
                className="font-mono text-[9px] fill-zinc-500 font-bold"
              >
                Day {idx + 1}
              </text>
            );
          })}
        </svg>

        {/* Dynamic Tooltip Portal Content */}
        {hoverIndex !== null && (
          <div
            id="chart-floating-tooltip"
            className="absolute bg-[#121215] text-zinc-200 rounded-xl p-3 shadow-xl border border-white/5 pointer-events-none z-10 w-48 text-xs transition-all duration-75"
            style={{
              left: getX(hoverIndex) - 96, // center tooltip on index dot
              top: getY(totalDailyTrend[hoverIndex]) - 110,
            }}
          >
            <div id="tooltip-date" className="font-mono text-[9px] uppercase tracking-wider text-zinc-500 mb-1 border-b border-white/5 pb-1 font-bold">
              DAY {hoverIndex + 1} SUMMARY
            </div>
            <div id="tooltip-total" className="flex justify-between items-center mb-1.5 font-medium text-zinc-300">
              <span>Total Outlay:</span>
              <span className="font-semibold text-indigo-400 font-mono">${totalDailyTrend[hoverIndex].toLocaleString()}</span>
            </div>
            <div id="tooltip-platforms" className="space-y-1 text-[11px] text-zinc-400 border-t border-white/5 pt-1.5">
              <div id="tooltip-meta" className="flex justify-between">
                <span className="text-zinc-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Meta:
                </span>
                <span className="font-mono font-medium">${metaTrend[hoverIndex]?.toLocaleString()}</span>
              </div>
              <div id="tooltip-google" className="flex justify-between">
                <span className="text-zinc-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Google:
                </span>
                <span className="font-mono font-medium">${googleTrend[hoverIndex]?.toLocaleString()}</span>
              </div>
              <div id="tooltip-linkedin" className="flex justify-between">
                <span className="text-zinc-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500" /> LinkedIn:
                </span>
                <span className="font-mono font-medium">${linkedinTrend[hoverIndex]?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
