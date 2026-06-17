import React, { useState } from 'react';
import { Send, ArrowUpDown, ChevronDown, CheckCircle2, PauseCircle, StopCircle, Sparkles, AlertCircle } from 'lucide-react';
import { Campaign, MarketingPlatform } from '../types';

interface CampaignTableProps {
  campaigns: Campaign[];
  onTriggerOptimize: (campaign: Campaign) => void;
}

export default function CampaignTable({ campaigns, onTriggerOptimize }: CampaignTableProps) {
  const [filterPlatform, setFilterPlatform] = useState<MarketingPlatform | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'paused'>('all');
  const [sortField, setSortField] = useState<keyof Campaign>('spend');
  const [sortAscending, setSortAscending] = useState<boolean>(false);

  // Handle Dynamic Sorting
  const sortCampaigns = (a: Campaign, b: Campaign) => {
    const valA = a[sortField];
    const valB = b[sortField];
    
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortAscending ? valA - valB : valB - valA;
    }
    
    // Fallback comparison for strings
    return sortAscending 
      ? String(valA).localeCompare(String(valB))
      : String(valB).localeCompare(String(valA));
  };

  const handleSortToggle = (field: keyof Campaign) => {
    if (sortField === field) {
      setSortAscending(!sortAscending);
    } else {
      setSortField(field);
      setSortAscending(false); // Default to highest/descending on click
    }
  };

  const filteredCampaigns = campaigns
    .filter(c => filterPlatform === 'all' || c.platform === filterPlatform)
    .filter(c => filterStatus === 'all' || c.status === filterStatus)
    .sort(sortCampaigns);

  // Platform badges styling helper
  const getPlatformChip = (platform: MarketingPlatform) => {
    switch (platform) {
      case 'meta':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold bg-indigo-500/15 border border-indigo-500/20 text-indigo-300">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" /> Meta Ads
          </span>
        );
      case 'google':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold bg-amber-500/15 border border-amber-500/20 text-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /> Google Ads
          </span>
        );
      case 'linkedin':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold bg-sky-500/15 border border-sky-500/20 text-sky-300">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" /> LinkedIn
          </span>
        );
      default:
        return <span className="text-zinc-400 capitalize">{platform}</span>;
    }
  };

  const getStatusIcon = (status: 'active' | 'paused' | 'ended') => {
    switch (status) {
      case 'active':
        return <CheckCircle2 size={13} className="text-emerald-400 stroke-[2.5]" />;
      case 'paused':
        return <PauseCircle size={13} className="text-amber-400 stroke-[2.5]" />;
      case 'ended':
        return <StopCircle size={13} className="text-zinc-500 stroke-[2.5]" />;
    }
  };

  const columns: { label: string; field: keyof Campaign; isNumeric: boolean }[] = [
    { label: 'Platform', field: 'platform', isNumeric: false },
    { label: 'Campaign Name', field: 'name', isNumeric: false },
    { label: 'Status', field: 'status', isNumeric: false },
    { label: 'Spend', field: 'spend', isNumeric: true },
    { label: 'Conversions', field: 'conversions', isNumeric: true },
    { label: 'CTR', field: 'ctr', isNumeric: true },
    { label: 'CPC', field: 'cpc', isNumeric: true },
    { label: 'CPA', field: 'cpa', isNumeric: true },
    { label: 'ROAS', field: 'roas', isNumeric: true },
  ];

  return (
    <div id="campaign-table-container" className="bg-[#0c0c0e]/60 border border-white/5 rounded-xl shadow-sm p-6">
      {/* Filtering Actions Row */}
      <div id="table-filter-bar" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h3 id="table-header-title" className="text-sm font-semibold text-zinc-100">Campaign Allocation Analysis</h3>
          <p id="table-header-subtitle" className="text-xs text-zinc-500">Perform micro-conversions audits on active ad sets</p>
        </div>
        
        {/* Filter Badges */}
        <div id="filters-action" className="flex flex-wrap items-center gap-3">
          <div id="platform-filter" className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">Platform:</span>
            <select
              id="select-platform"
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value as MarketingPlatform | 'all')}
              className="text-xs font-semibold text-zinc-300 bg-zinc-900/60 border border-white/5 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Channels</option>
              <option value="meta">Meta Ads</option>
              <option value="google">Google Ads</option>
              <option value="linkedin">LinkedIn Ads</option>
            </select>
          </div>

          <div id="status-filter" className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">Status:</span>
            <select
              id="select-status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'paused')}
              className="text-xs font-semibold text-zinc-300 bg-zinc-900/60 border border-white/5 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All States</option>
              <option value="active">Active Only</option>
              <option value="paused">Paused Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Primary Data Grid */}
      <div id="table-scroll-wrapper" className="overflow-x-auto border border-white/5 rounded-xl">
        <table id="campaign-raw-table" className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-900/30 border-b border-white/5 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              {columns.map((col, idx) => (
                <th
                  key={`th-${idx}`}
                  id={`th-col-${col.field}`}
                  onClick={() => handleSortToggle(col.field)}
                  className={`px-4 py-3.5 cursor-pointer hover:bg-zinc-900/50 hover:text-zinc-100 transition-colors ${
                    col.isNumeric ? 'text-right' : ''
                  }`}
                >
                  <div className={`flex items-center gap-1.5 ${col.isNumeric ? 'justify-end' : ''}`}>
                    <span>{col.label}</span>
                    <ArrowUpDown size={11} className={sortField === col.field ? 'text-indigo-400' : 'text-zinc-600'} />
                  </div>
                </th>
              ))}
              <th id="th-col-actions" className="px-4 py-3.5 text-center text-[10px] font-bold tracking-widest text-zinc-400 uppercase">AI Optimization</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-xs text-zinc-300">
            {filteredCampaigns.length > 0 ? (
              filteredCampaigns.map((camp, idx) => {
                const cpaSpike = camp.cpa > 40 && camp.platform !== 'linkedin'; // threshold flag

                return (
                  <tr
                    key={camp.id}
                    id={`table-row-${camp.id}`}
                    className="hover:bg-zinc-900/35 transition-colors"
                  >
                    {/* Platform */}
                    <td id={`row-platform-${camp.id}`} className="px-4 py-4 whitespace-nowrap">
                      {getPlatformChip(camp.platform)}
                    </td>

                    {/* Campaign Name */}
                    <td id={`row-name-${camp.id}`} className="px-4 py-4 max-w-[220px] font-semibold text-zinc-100">
                      <div className="line-clamp-2">{camp.name}</div>
                    </td>

                    {/* Status */}
                    <td id={`row-status-${camp.id}`} className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 capitalize font-semibold text-zinc-350">
                        {getStatusIcon(camp.status)}
                        <span>{camp.status}</span>
                      </div>
                    </td>

                    {/* Spend */}
                    <td id={`row-spend-${camp.id}`} className="px-4 py-4 whitespace-nowrap text-right font-mono font-semibold text-zinc-100">
                      ${camp.spend.toLocaleString()}
                    </td>

                    {/* Conversions */}
                    <td id={`row-conv-${camp.id}`} className="px-4 py-4 whitespace-nowrap text-right font-mono font-medium text-zinc-300">
                      {camp.conversions.toLocaleString()}
                    </td>

                    {/* CTR */}
                    <td id={`row-ctr-${camp.id}`} className="px-4 py-4 whitespace-nowrap text-right font-mono text-zinc-450">
                      {(camp.ctr * 100).toFixed(2)}%
                    </td>

                    {/* CPC */}
                    <td id={`row-cpc-${camp.id}`} className="px-4 py-4 whitespace-nowrap text-right font-mono text-zinc-450">
                      ${camp.cpc.toFixed(2)}
                    </td>

                    {/* CPA */}
                    <td id={`row-cpa-${camp.id}`} className="px-4 py-4 whitespace-nowrap text-right font-mono">
                      <div className="flex items-center justify-end gap-1.5">
                        {cpaSpike && <AlertCircle size={12} className="text-rose-400 animate-pulse" />}
                        <span className={`font-semibold ${cpaSpike ? 'text-rose-450' : 'text-zinc-100'}`}>
                          ${camp.cpa.toFixed(2)}
                        </span>
                      </div>
                    </td>

                    {/* ROAS */}
                    <td id={`row-roas-${camp.id}`} className="px-4 py-4 whitespace-nowrap text-right font-mono">
                      <span className={`font-bold px-2 py-0.5 rounded border ${
                        camp.roas >= 4.0 
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
                          : camp.roas >= 2.5 
                          ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300' 
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
                      }`}>
                        {camp.roas.toFixed(2)}x
                      </span>
                    </td>

                    {/* Action trigger button */}
                    <td id={`row-actions-${camp.id}`} className="px-4 py-4 whitespace-nowrap text-center">
                      <button
                        id={`btn-optimize-${camp.id}`}
                        onClick={() => onTriggerOptimize(camp)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/5 hover:border-indigo-500 hover:bg-indigo-600 text-zinc-300 hover:text-white font-bold transform hover:scale-[1.03] transition-all cursor-pointer"
                      >
                        <Sparkles size={11} className="text-indigo-400" />
                        <span>Optimize</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td id="table-nodata" colSpan={10} className="px-4 py-12 text-center text-zinc-500">
                  <div className="max-w-md mx-auto">
                    <span className="text-base text-zinc-450">🔍 No campaigns found matching filters</span>
                    <p className="text-xs text-zinc-600 mt-1">Try relaxing platform tags or scenario modes in the sidebar</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
