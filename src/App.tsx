import React, { useState } from 'react';
import { Brain, Calendar, Sparkles, Filter, ChevronRight, CheckCircle, RefreshCw } from 'lucide-react';
import Sidebar from './components/Sidebar';
import MetricCards from './components/MetricCards';
import SpendChart from './components/charts/SpendChart';
import SpendShare from './components/charts/SpendShare';
import CampaignTable from './components/CampaignTable';
import GTMPanel from './components/GTMPanel';
import SettingsPanel from './components/SettingsPanel';
import AIAssistant from './components/AIAssistant';
import { ApiCredentials, DashboardData, Message, Campaign } from './types';
import { INDUSTRY_PRESETS } from './data';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'campaigns' | 'gtm' | 'settings'>('dashboard');
  const [credentials, setCredentials] = useState<ApiCredentials>({
    mode: 'demo',
    preset: 'ecom',
  });

  const [aiOpen, setAiOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<Message[]>([
    {
      id: 'greeting',
      sender: 'assistant',
      text: "👋 Welcome to **AdIntel**! I have examined your active marketing telemetry. Ask me key questions about performance multipliers or copywriting variants.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  // Retrieve current dashboard data based on selected active preset scenario
  const getActiveData = (): DashboardData => {
    const presetKey = credentials.preset;
    return INDUSTRY_PRESETS[presetKey]?.data || INDUSTRY_PRESETS.ecom.data;
  };

  const dashboardData = getActiveData();
  const presetConfig = INDUSTRY_PRESETS[credentials.preset] || INDUSTRY_PRESETS.ecom;

  // Handles deep link contextual optimize triggers from cards or campaign rows
  const handleTriggerOptimize = (campaign: Campaign) => {
    const promptText = `Analyze the campaign "[${campaign.platform.toUpperCase()}] ${campaign.name}". 
Its current stats are:
- Spend: $${campaign.spend.toLocaleString()}
- Conversions: ${campaign.conversions.toLocaleString()}
- CTR: ${(campaign.ctr * 100).toFixed(2)}%
- CPA: $${campaign.cpa.toFixed(2)}
- ROAS: ${campaign.roas.toFixed(2)}x

What concrete modifications in variables or targeting do you propose to optimize CPA margins and boost CTR?`;

    setAiOpen(true);
    // Automatically submit to advisor messaging feed
    const userMsg: Message = {
      id: `m-deep-${Date.now()}`,
      sender: 'user',
      text: promptText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...aiMessages, userMsg];
    setAiMessages(updatedMessages);

    // Call server API for immediate recommendation
    triggerImmediateAiQuery(updatedMessages);
  };

  const triggerImmediateAiQuery = async (updatedMessages: Message[]) => {
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          dashboardData,
          credentials
        })
      });

      if (!response.ok) throw new Error('Proxy connection faulted.');
      const data = await response.json();

      const assistantMsg: Message = {
        id: `m-deep-reply-${Date.now()}`,
        sender: 'assistant',
        text: data.text || "No recommendations could be compiled.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setAiMessages(prev => [...prev, assistantMsg]);
    } catch (e: any) {
      const errorMsg: Message = {
        id: `m-deep-reply-${Date.now()}`,
        sender: 'assistant',
        text: `⚠️ **AdIntel Connection Fault**: ${e.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setAiMessages(prev => [...prev, errorMsg]);
    }
  };

  const handleSaveCredentials = () => {
    // Show visual confirmation on screen
    alert("API configurations proxied securely! Data structures saved.");
  };

  return (
    <div id="adintel-app-layout" className="min-h-screen bg-[#050507] text-zinc-100 flex select-text">
      {/* Sidebar navigation column */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        credentials={credentials}
        setCredentials={setCredentials}
        onOpenChat={() => setAiOpen(true)}
      />

      {/* Main dashboard content container */}
      <main
        id="main-scroller"
        className={`flex-1 min-h-screen bg-[#050507] transition-all duration-300 ${
          aiOpen ? 'mr-96' : 'mr-0'
        }`}
        style={{ marginLeft: '16rem' }} // matches sidebar width 64
      >
        <div id="content-container" className="px-8 py-6 max-w-7xl mx-auto">
          {/* Header Dashboard Control Banner */}
          <header id="dashboard-header" className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 border-b border-white/5 pb-6">
            <div id="header-slug">
              <div id="header-breadcrumbs" className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 mb-1">
                <span>Performance Hub</span>
                <ChevronRight size={12} className="text-zinc-600" />
                <span className="text-zinc-400 capitalize">{activeTab} View</span>
              </div>
              <h2 id="header-main-title" className="text-xl font-bold font-sans text-zinc-150 tracking-tight flex items-center gap-2">
                AdIntel Analytical Portal
              </h2>
              {credentials.mode === 'demo' && (
                <p id="scenario-desc" className="text-xs text-zinc-400 mt-1 leading-normal max-w-2xl font-medium">
                  🚀 Active Scenario: <strong className="text-zinc-300">{presetConfig.name}</strong> — {presetConfig.description}
                </p>
              )}
            </div>

            {/* Quick action triggers */}
            <div id="header-controls" className="flex items-center gap-3">
              <div className="bg-zinc-900 border border-white/5 rounded-xl px-3 py-1.5 flex items-center gap-2 text-zinc-400 font-semibold text-xs">
                <Calendar size={13} className="text-zinc-500" />
                <span>June 1 – June 14, 2026</span>
              </div>
              <button
                id="btn-header-consult-ai"
                onClick={() => setAiOpen(!aiOpen)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-xs transition-all active:scale-[0.98] cursor-pointer"
              >
                <Brain size={14} className="text-indigo-600" />
                <span>{aiOpen ? 'Fold Advisor' : 'Consult Advisor'}</span>
              </button>
            </div>
          </header>

          {/* Dynamic Views Render Segment */}
          {activeTab === 'dashboard' && (
            <div id="tab-view-dashboard" className="space-y-8 animate-fade-in">
              {/* Aggregated Quick Metrics Deck */}
              <MetricCards data={dashboardData} />

              {/* Bento Spend Coordinates Grid */}
              <div id="dashboard-plots-grid" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div id="spend-chart-col" className="lg:col-span-2 h-full">
                  <SpendChart data={dashboardData} />
                </div>
                <div id="spend-share-col" className="h-full">
                  <SpendShare data={dashboardData} />
                </div>
              </div>

              {/* Active campaign snapshots section */}
              <div id="campaigns-snap-section">
                <div id="snap-header" className="mb-4">
                  <h3 id="snap-title" className="text-sm font-semibold text-zinc-100">Campaign Snapshot</h3>
                  <p id="snap-subtitle" className="text-xs text-zinc-500">Sort, query, and deep link campaign indicators directly to AI chat</p>
                </div>
                <CampaignTable
                  campaigns={dashboardData.campaigns}
                  onTriggerOptimize={handleTriggerOptimize}
                />
              </div>
            </div>
          )}

          {activeTab === 'campaigns' && (
            <div id="tab-view-campaigns" className="space-y-4">
              <CampaignTable
                campaigns={dashboardData.campaigns}
                onTriggerOptimize={handleTriggerOptimize}
              />
            </div>
          )}

          {activeTab === 'gtm' && (
            <div id="tab-view-gtm">
              <GTMPanel tags={dashboardData.gtmTags} />
            </div>
          )}

          {activeTab === 'settings' && (
            <div id="tab-view-settings">
              <SettingsPanel
                credentials={credentials}
                setCredentials={setCredentials}
                onSave={handleSaveCredentials}
              />
            </div>
          )}
        </div>
      </main>

      {/* Floating or Right Docked AI Assistant Chat Sheets */}
      <AIAssistant
        isOpen={aiOpen}
        onClose={() => setAiOpen(!aiOpen)}
        dashboardData={dashboardData}
        credentials={credentials}
        messages={aiMessages}
        setMessages={setAiMessages}
      />
    </div>
  );
}
