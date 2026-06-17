import React from 'react';
import { LayoutDashboard, TableProperties, Tag, Settings, Brain, BarChart3, Radio } from 'lucide-react';
import { ApiCredentials, IndustryPreset } from '../types';

interface SidebarProps {
  activeTab: 'dashboard' | 'campaigns' | 'gtm' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'campaigns' | 'gtm' | 'settings') => void;
  credentials: ApiCredentials;
  setCredentials: (creds: ApiCredentials) => void;
  onOpenChat: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  credentials,
  setCredentials,
  onOpenChat
}: SidebarProps) {
  const handlePresetChange = (preset: IndustryPreset) => {
    setCredentials({ ...credentials, preset });
  };

  const handleModeToggle = (mode: 'demo' | 'live') => {
    setCredentials({ ...credentials, mode });
  };

  return (
    <aside id="sidebar-container" className="fixed left-0 top-0 bottom-0 w-64 bg-[#0c0c0e] border-r border-white/5 text-zinc-300 flex flex-col z-30">
      {/* Brand Header */}
      <div id="brand-header" className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
        <div id="brand-logo" className="flex items-center gap-3">
          <div id="logo-icon-container" className="w-8 h-8 bg-zinc-800 rounded-md flex items-center justify-center border border-white/10">
            <div className="w-3 h-3 bg-indigo-500 rounded-sm shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
          </div>
          <div>
            <h1 id="brand-title" className="font-sans font-bold text-zinc-100 text-base tracking-tight select-none">AdIntel</h1>
            <p id="brand-subtitle" className="text-[10px] text-zinc-500 uppercase tracking-[0.15em] font-mono font-semibold">Performance Hub</p>
          </div>
        </div>
        <div id="connection-indicator" className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-zinc-900 border border-white/5 shadow-sm">
          <span id="indicator-dot" className={`w-1.5 h-1.5 rounded-full animate-pulse ${credentials.mode === 'live' ? 'bg-emerald-500/80' : 'bg-indigo-500/80'}`} />
          <span id="indicator-label" className="text-[9px] font-mono text-zinc-400 capitalize">{credentials.mode}</span>
        </div>
      </div>

      {/* Preset Selector Widget */}
      <div id="preset-selector-container" className="p-4 mx-3 my-4 bg-zinc-900/50 border border-white/5 rounded-xl">
        <div id="scenario-header" className="flex items-center justify-between mb-2.5">
          <label id="scenario-label" className="text-[9px] font-bold font-sans uppercase tracking-[0.15em] text-zinc-500 flex items-center gap-1.5">
            <Radio size={11} className="text-indigo-400" /> Scenario Mode
          </label>
        </div>
        <div id="preset-buttons" className="grid grid-cols-1 gap-1">
          <button
            id="preset-ecom"
            onClick={() => { handleModeToggle('demo'); handlePresetChange('ecom'); }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-between ${
              credentials.mode === 'demo' && credentials.preset === 'ecom'
                ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                : 'hover:bg-zinc-800/40 text-zinc-400 border border-transparent hover:text-zinc-300'
            }`}
          >
            <span>🛍️ Black Friday Retail</span>
          </button>
          <button
            id="preset-saas"
            onClick={() => { handleModeToggle('demo'); handlePresetChange('saas'); }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-between ${
              credentials.mode === 'demo' && credentials.preset === 'saas'
                ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                : 'hover:bg-zinc-800/40 text-zinc-400 border border-transparent hover:text-zinc-300'
            }`}
          >
            <span>💼 B2B Enterprise SaaS</span>
          </button>
          <button
            id="preset-mobile"
            onClick={() => { handleModeToggle('demo'); handlePresetChange('mobile_app'); }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-between ${
              credentials.mode === 'demo' && credentials.preset === 'mobile_app'
                ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                : 'hover:bg-zinc-800/40 text-zinc-400 border border-transparent hover:text-zinc-300'
            }`}
          >
            <span>📱 App Installs & Subs</span>
          </button>
        </div>
      </div>

      {/* Navigation Links */}
      <h3 className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 font-extrabold px-6 mb-2">Workspace Navigation</h3>
      <nav id="sidebar-navigation" className="px-3 flex-1 space-y-1">
        <button
          id="nav-dashboard"
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'dashboard'
              ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.25)] border border-indigo-500/20'
              : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
          }`}
        >
          <LayoutDashboard id="icon-dashboard" size={16} />
          <span>Analytics Dashboard</span>
        </button>

        <button
          id="nav-campaigns"
          onClick={() => setActiveTab('campaigns')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'campaigns'
              ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.25)] border border-indigo-500/20'
              : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
          }`}
        >
          <TableProperties id="icon-campaigns" size={16} />
          <span>Active Campaigns</span>
        </button>

        <button
          id="nav-gtm"
          onClick={() => setActiveTab('gtm')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'gtm'
              ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.25)] border border-indigo-500/20'
              : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
          }`}
        >
          <Tag id="icon-gtm" size={16} />
          <span>Tag Health (GTM)</span>
        </button>

        <button
          id="nav-settings"
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === 'settings'
              ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.25)] border border-indigo-500/20'
              : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
          }`}
        >
          <Settings id="icon-settings" size={16} />
          <span>Live Integrations</span>
        </button>
      </nav>

      {/* AI Sticky CTA */}
      <div id="ai-cta-container" className="p-4 mx-3 my-4 bg-zinc-900/30 border border-white/5 rounded-2xl">
        <div id="ai-cta" className="flex flex-col gap-2.5 text-center">
          <div id="ai-cta-badge" className="mx-auto bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1">
            <Brain size={10} className="text-indigo-400 animate-pulse" /> Advanced AI Copilot
          </div>
          <p id="ai-cta-text" className="text-[10px] text-zinc-500 leading-relaxed font-medium">
            Ask Gemini queries, audit tag states, or draft microcopies.
          </p>
          <button
            id="ai-cta-button"
            onClick={onOpenChat}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(79,70,229,0.35)] transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer"
          >
            <Brain size={13} />
            <span>Consult AI Advisor</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
