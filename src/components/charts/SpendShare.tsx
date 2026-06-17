import React, { useState } from 'react';
import { DashboardData } from '../../types';

interface SpendShareProps {
  data: DashboardData;
}

export default function SpendShare({ data }: SpendShareProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const metaSpend = data.platforms.meta.spend;
  const googleSpend = data.platforms.google.spend;
  const linkedinSpend = data.platforms.linkedin.spend;
  const totalSpend = metaSpend + googleSpend + linkedinSpend || 1;

  const platforms = [
    { name: 'Meta Ads', spend: metaSpend, color: '#6366f1', textClass: 'text-indigo-500' },
    { name: 'Google Ads', spend: googleSpend, color: '#f59e0b', textClass: 'text-amber-500' },
    { name: 'LinkedIn Ads', spend: linkedinSpend, color: '#0ea5e9', textClass: 'text-sky-500' },
  ];

  // Map to percentages and angles
  let accumulatedAngle = 0;
  const segments = platforms.map((p, idx) => {
    const percentage = p.spend / totalSpend;
    const angleLength = percentage * 360;
    const startAngle = accumulatedAngle;
    const endAngle = accumulatedAngle + angleLength;
    accumulatedAngle = endAngle;

    return {
      ...p,
      percentage,
      startAngle,
      endAngle,
      midAngle: startAngle + angleLength / 2,
    };
  });

  // Trigonometry helper to evaluate polar SVG arcs
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  const drawSegmentArc = (
    centerX: number,
    centerY: number,
    radius: number,
    startAngle: number,
    endAngle: number
  ) => {
    // If it is practically a full circle, prevent coordinate calculation collisions
    const safeEndAngle = endAngle - startAngle >= 359.9 ? startAngle + 359.9 : endAngle;
    const start = polarToCartesian(centerX, centerY, radius, safeEndAngle);
    const end = polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = safeEndAngle - startAngle <= 180 ? '0' : '1';
    
    return [
      'M', start.x, start.y,
      'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y
    ].join(' ');
  };

  const size = 180;
  const center = size / 2;
  const radius = 64;
  const strokeWidth = 18;

  return (
    <div id="spend-share-card" className="bg-[#0c0c0e]/60 border border-white/5 rounded-xl p-6 shadow-sm flex flex-col h-full justify-between">
      <div id="share-header" className="mb-4">
        <h3 id="share-title" className="text-sm font-semibold text-zinc-100">Platform Market Share</h3>
        <p id="share-subtitle" className="text-xs text-zinc-500">Budget allocation ratio across key channels</p>
      </div>

      <div id="share-body" className="flex items-center justify-around gap-4 my-auto">
        {/* Arc Visualizer Donut */}
        <div id="donut-visualizer" className="relative" style={{ width: size, height: size }}>
          <svg id="donut-svg" width={size} height={size} className="overflow-visible select-none">
            {/* Draw Base Circle Backing */}
            <circle
              id="donut-backing-circle"
              cx={center}
              cy={center}
              r={radius}
              fill="transparent"
              stroke="rgba(255, 255, 255, 0.03)"
              strokeWidth={strokeWidth}
            />

            {/* Draw Active Platform Curves */}
            {segments.map((seg, idx) => {
              if (seg.percentage === 0) return null;
              const isHovered = hoverIndex === idx;
              const pathString = drawSegmentArc(center, center, radius, seg.startAngle, seg.endAngle);

              return (
                <path
                  key={`arc-${idx}`}
                  id={`donut-arc-path-${idx}`}
                  d={pathString}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeLinecap="round"
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoverIndex(idx)}
                  onMouseLeave={() => setHoverIndex(null)}
                />
              );
            })}
          </svg>

          {/* Central Percentage Label Card */}
          <div id="donut-central-label" className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            {hoverIndex !== null ? (
              <>
                <span id="central-pct" className="text-lg font-bold text-zinc-100 font-mono">
                  {(segments[hoverIndex].percentage * 100).toFixed(0)}%
                </span>
                <span id="central-label" className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider text-center max-w-[80px] truncate">
                  {segments[hoverIndex].name}
                </span>
              </>
            ) : (
              <>
                <span id="central-total-label" className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono font-bold">
                  TOTAL SPENT
                </span>
                <span id="central-total" className="text-base font-extrabold text-zinc-100 font-mono">
                  ${totalSpend.toLocaleString()}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Donut Legends Side */}
        <div id="donut-legends" className="flex flex-col gap-3.5 py-1">
          {segments.map((seg, idx) => (
            <div
              key={`legend-${idx}`}
              id={`donut-legend-${idx}`}
              className={`flex flex-col border-l-2 pl-2.5 transition-all cursor-pointer ${
                hoverIndex === idx ? 'border-white/20' : 'border-transparent'
              }`}
              onMouseEnter={() => setHoverIndex(idx)}
              onMouseLeave={() => setHoverIndex(null)}
            >
              <div id={`legend-title-${idx}`} className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: seg.color }} />
                <span>{seg.name}</span>
              </div>
              <div id={`legend-stats-${idx}`} className="flex items-baseline gap-2 mt-0.5">
                <span className="text-xs text-zinc-400 font-mono font-medium">
                  ${seg.spend.toLocaleString()}
                </span>
                <span className={`text-[10px] font-semibold font-mono ${seg.textClass}`}>
                  ({(seg.percentage * 100).toFixed(1)}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
