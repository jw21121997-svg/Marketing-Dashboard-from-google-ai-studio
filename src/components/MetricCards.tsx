import React from 'react';
import { Sparkles, ArrowUpRight, ArrowDownRight, DollarSign, Target, TrendingUp, Percent, MousePointerClick, Users } from 'lucide-react';
import { DashboardData } from '../types';

interface MetricCardsProps {
  data: DashboardData;
}

export default function MetricCards({ data }: MetricCardsProps) {
  const { summary, platforms } = data;

  const cards = [
    {
      id: 'spend',
      title: 'Cumulative Spend',
      value: `$${summary.totalSpend.toLocaleString()}`,
      change: '+14.2%',
      isPositive: true,
      description: 'Total continuous ad buy budget',
      icon: DollarSign,
      color: 'indigo',
      trend: platforms.meta.trend.map((v, i) => v + (platforms.google.trend[i] || 0) + (platforms.linkedin.trend[i] || 0)),
    },
    {
      id: 'conversions',
      title: 'Total Conversions',
      value: summary.totalConversions.toLocaleString(),
      change: '+22.8%',
      isPositive: true,
      description: 'Purchases, leads, or site trials',
      icon: Target,
      color: 'emerald',
      trend: platforms.meta.trend.map((v, i) => Math.round((v + (platforms.google.trend[i] || 0)) * 0.05)), // conversions mock scaling
    },
    {
      id: 'roas',
      title: 'Average ROAS',
      value: `${summary.avgROAS.toFixed(2)}x`,
      change: '+8.4%',
      isPositive: true,
      description: 'Revenue yield to marketing outlay',
      icon: TrendingUp,
      color: 'amber',
      trend: [3.8, 3.9, 3.7, 3.9, 4.0, 4.1, 3.9, 4.1, 4.15, 4.1, 4.2, 4.1, 4.0, summary.avgROAS],
    },
    {
      id: 'cpa',
      title: 'Cost Per Acquisition',
      value: `$${summary.avgCPA.toFixed(2)}`,
      change: '-12.6%',
      isPositive: true, // A decrease in CPA is positive
      description: 'Average load cost per client buy',
      icon: Sparkles,
      color: 'rose',
      trend: [26.4, 25.8, 25.4, 25.9, 24.8, 24.1, 24.5, 23.9, 23.8, 24.0, 23.5, 23.8, 23.4, summary.avgCPA],
    },
    {
      id: 'ctr',
      title: 'CTR (Ad Relevance)',
      value: `${(summary.avgCTR * 100).toFixed(2)}%`,
      change: '+4.1%',
      isPositive: true,
      description: 'Average Click-Through Rate',
      icon: Percent,
      color: 'cyan',
      trend: [2.9, 3.0, 3.1, 3.0, 3.2, 3.1, 3.3, 3.2, 3.25, 3.1, 3.2, 3.15, 3.2, summary.avgCTR * 100],
    },
    {
      id: 'active-users',
      title: 'GA4 Active Users',
      value: platforms.ga4.activeUsers.toLocaleString(),
      change: '+18.5%',
      isPositive: true,
      description: 'Active sessions triggered on site',
      icon: Users,
      color: 'sky',
      trend: [32000, 34000, 36000, 35000, 38000, 41000, 40000, 42000, 41500, 44000, 46000, 45000, 47000, platforms.ga4.activeUsers],
    },
  ];

  // Helper to generate sparkline path
  const makeSparkline = (trend: number[], width = 76, height = 24) => {
    if (trend.length < 2) return '';
    const max = Math.max(...trend);
    const min = Math.min(...trend);
    const range = max - min || 1;
    
    return trend.map((v, i) => {
      const x = (i / (trend.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
  };

  const colorStyles: Record<string, { bg: string; border: string; text: string; iconBg: string; spark: string }> = {
    indigo: {
      bg: 'hover:bg-indigo-500/5',
      border: 'border-white/5',
      text: 'text-indigo-400',
      iconBg: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20',
      spark: '#6366f1',
    },
    emerald: {
      bg: 'hover:bg-emerald-500/5',
      border: 'border-white/5',
      text: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
      spark: '#34d399',
    },
    amber: {
      bg: 'hover:bg-amber-500/5',
      border: 'border-white/5',
      text: 'text-amber-400',
      iconBg: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
      spark: '#fbbf24',
    },
    rose: {
      bg: 'hover:bg-rose-500/5',
      border: 'border-white/5',
      text: 'text-rose-400',
      iconBg: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
      spark: '#f43f5e',
    },
    cyan: {
      bg: 'hover:bg-cyan-500/5',
      border: 'border-white/5',
      text: 'text-cyan-400',
      iconBg: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
      spark: '#22d3ee',
    },
    sky: {
      bg: 'hover:bg-sky-500/5',
      border: 'border-white/5',
      text: 'text-sky-400',
      iconBg: 'bg-sky-500/10 text-sky-400 border border-sky-500/20',
      spark: '#38bdf8',
    },
  };

  return (
    <div id="metric-cards-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {cards.map((card, idx) => {
        const styles = colorStyles[card.color] || colorStyles.indigo;
        const Icon = card.icon;

        return (
          <div
            key={card.id}
            id={`metric-card-${card.id}`}
            className={`bg-[#0c0c0e]/60 border border-white/5 rounded-xl p-5 hover:border-white/10 transition-all duration-305 ${styles.bg}`}
          >
            <div id={`card-heading-${card.id}`} className="flex items-start justify-between mb-3.5">
              <span id={`card-title-${card.id}`} className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-500">
                {card.title}
              </span>
              <div id={`card-icon-container-${card.id}`} className={`p-2 rounded-lg ${styles.iconBg}`}>
                <Icon id={`card-icon-${card.id}`} size={15} />
              </div>
            </div>

            <div id={`card-content-${card.id}`} className="flex items-end justify-between">
              <div>
                <h4 id={`card-value-${card.id}`} className="text-2xl font-semibold text-zinc-100 tracking-tight font-mono select-all">
                  {card.value}
                </h4>
                <div id={`card-change-container-${card.id}`} className="flex items-center gap-2 mt-2">
                  <span
                    id={`card-badge-${card.id}`}
                    className={`inline-flex items-center text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                      card.isPositive
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}
                  >
                    {card.isPositive ? <ArrowUpRight size={10} className="mr-0.5" /> : <ArrowDownRight size={10} className="mr-0.5" />}
                    {card.change}
                  </span>
                  <span id={`card-desc-${card.id}`} className="text-[10px] text-zinc-500 line-clamp-1">{card.description}</span>
                </div>
              </div>

              {/* Sparkline Graphic Column */}
              <div id={`card-sparkline-box-${card.id}`} className="flex flex-col items-end pr-1 select-none">
                <svg id={`sparkline-svg-${card.id}`} width={76} height={24} className="overflow-visible opacity-80 hover:opacity-100 transition-opacity">
                  <path
                    id={`sparkline-path-${card.id}`}
                    d={makeSparkline(card.trend, 76, 24)}
                    fill="none"
                    stroke={styles.spark}
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span id={`sparkline-label-${card.id}`} className="text-[8px] text-zinc-600 font-mono mt-1 tracking-wider font-semibold">
                  TRENDING
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
