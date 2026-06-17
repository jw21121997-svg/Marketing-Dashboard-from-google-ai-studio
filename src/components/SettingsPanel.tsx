import React, { useState } from 'react';
import { Settings, ShieldCheck, HelpCircle, Save, CheckCircle2, Radio, Zap } from 'lucide-react';
import { ApiCredentials, IndustryPreset } from '../types';

interface SettingsPanelProps {
  credentials: ApiCredentials;
  setCredentials: (creds: ApiCredentials) => void;
  onSave: () => void;
}

export default function SettingsPanel({ credentials, setCredentials, onSave }: SettingsPanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const handleModeChange = (mode: 'demo' | 'live') => {
    setCredentials({ ...credentials, mode });
    setDirty(true);
  };

  const handleInputChange = (field: keyof ApiCredentials, value: string) => {
    setCredentials({ ...credentials, [field]: value });
    setDirty(true);
  };

  const executeSave = () => {
    onSave();
    setDirty(false);
  };

  return (
    <div id="settings-panel-scroller" className="space-y-8 select-text animate-fade-in">
      {/* Grid: Mode Toggles */}
      <div id="settings-header-banner" className="bg-[#0c0c0e]/60 border border-white/5 rounded-xl p-6 shadow-sm">
        <h3 id="settings-banner-title" className="text-sm font-semibold text-zinc-100 mb-3 flex items-center gap-2">
          <Zap size={16} className="text-indigo-400" /> Operational Data Mode
        </h3>
        <p id="settings-banner-desc" className="text-xs text-zinc-500 max-w-2xl mb-5 leading-relaxed">
          Toggle between simulated industry presets or supply your live performance marketing API parameters. Real keys proxy server-side safely.
        </p>

        <div id="mode-selectors" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option A: Demo Scenario Presets */}
          <div
            id="mode-demo"
            onClick={() => handleModeChange('demo')}
            className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex items-start gap-3 ${
              credentials.mode === 'demo'
                ? 'bg-indigo-500/10 border-indigo-500 text-zinc-100 shadow-sm'
                : 'bg-zinc-900/40 border-white/5 text-zinc-400 hover:border-white/10'
            }`}
          >
            <input
              id="radio-demo"
              type="radio"
              checked={credentials.mode === 'demo'}
              onChange={() => {}}
              className="mt-1 accent-indigo-500"
            />
            <div>
              <h4 className="text-xs font-bold font-sans">Interactive Scenario Preset Mode (Demo)</h4>
              <p className="text-[10px] text-zinc-500 mt-1 leading-normal font-semibold">
                Explores ready-made marketing aggregates (ROAS curves, campaign grids, custom GTM GTM loads) for E-com, SaaS, and Mobile App scenarios. No APIs required. Perfect for testing AI reasoning.
              </p>
            </div>
          </div>

          {/* Option B: Active Pipeline Connections */}
          <div
            id="mode-live"
            onClick={() => handleModeChange('live')}
            className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex items-start gap-3 ${
              credentials.mode === 'live'
                ? 'bg-rose-500/10 border-rose-500 text-zinc-100 shadow-sm'
                : 'bg-zinc-900/40 border-white/5 text-zinc-400 hover:border-white/10'
            }`}
          >
            <input
              id="radio-live"
              type="radio"
              checked={credentials.mode === 'live'}
              onChange={() => {}}
              className="mt-1 accent-rose-500"
            />
            <div>
              <h4 className="text-xs font-bold font-sans">Real-time Marketing API Integrations</h4>
              <p className="text-[10px] text-zinc-500 mt-1 leading-normal font-semibold">
                Streams live analytics directly from Meta Graph, Google Ads reports, LinkedIn campaign managers, or active Google Analytics v4 property configurations.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Credentials & Setup Instructions */}
      <div id="settings-credentials-form" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* API Inputs Segment */}
        <div id="inputs-left" className="lg:col-span-2 bg-[#0c0c0e]/60 border border-white/5 rounded-xl p-6 shadow-sm space-y-5">
          <h3 id="form-title" className="text-xs font-bold uppercase tracking-wider text-zinc-550">Marketing API Credentials</h3>
          
          <div id="grid-meta-inputs" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wide block mb-1">Meta Access Token</label>
              <input
                id="input-meta-token"
                type="password"
                value={credentials.metaToken || ''}
                onChange={(e) => handleInputChange('metaToken', e.target.value)}
                placeholder="EAA..."
                className="w-full text-xs text-zinc-200 bg-zinc-900/60 border border-white/5 rounded-lg p-2 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wide block mb-1">Meta Ad Account ID</label>
              <input
                id="input-meta-account"
                type="text"
                value={credentials.metaAdAccountId || ''}
                onChange={(e) => handleInputChange('metaAdAccountId', e.target.value)}
                placeholder="act_XXXXXXXXX"
                className="w-full text-xs text-zinc-200 bg-zinc-900/60 border border-white/5 rounded-lg p-2 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div id="grid-google-inputs" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wide block mb-1">Google Ads CID</label>
              <input
                id="input-google-cid"
                type="text"
                value={credentials.googleAdsId || ''}
                onChange={(e) => handleInputChange('googleAdsId', e.target.value)}
                placeholder="XXX-XXX-XXXX"
                className="w-full text-xs text-zinc-200 bg-zinc-900/60 border border-white/5 rounded-lg p-2 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wide block mb-1">GA4 Property ID</label>
              <input
                id="input-ga4-id"
                type="text"
                value={credentials.ga4PropertyId || ''}
                onChange={(e) => handleInputChange('ga4PropertyId', e.target.value)}
                placeholder="properties/XXXXXXXXX"
                className="w-full text-xs text-zinc-200 bg-zinc-900/60 border border-white/5 rounded-lg p-2 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wide block mb-1">LinkedIn Developer Token</label>
            <input
              id="input-linkedin"
              type="password"
              value={credentials.linkedinToken || ''}
              onChange={(e) => handleInputChange('linkedinToken', e.target.value)}
              placeholder="AQ..."
              className="w-full text-xs text-zinc-200 bg-zinc-900/60 border border-white/5 rounded-lg p-2 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {/* Save trigger */}
          <div id="save-settings-bar" className="flex items-center justify-between border-t border-white/5 pt-4 mt-6">
            <span id="save-status" className="text-[11px] text-zinc-500 font-semibold">
              {dirty ? '⚠️ Unsaved credential modifications' : '🔒 Secure server side environment proxy'}
            </span>
            <button
              id="btn-save-credentials"
              onClick={executeSave}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                dirty 
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer active:scale-95' 
                  : 'bg-zinc-900 text-zinc-650 border border-white/5 cursor-not-allowed'
              }`}
              disabled={!dirty}
            >
              <Save size={13} />
              <span>Save Credentials</span>
            </button>
          </div>
        </div>

        {/* Setup documentation segment */}
        <div id="docs-right" className="bg-[#0c0c0e]/30 border border-white/5 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div id="docs-header" className="flex items-center gap-2 mb-3 text-zinc-350">
              <HelpCircle size={15} />
              <h4 id="docs-title" className="text-xs font-bold uppercase tracking-widest font-mono">Integration Guide</h4>
            </div>

            <div id="docs-scroller" className="space-y-4 text-[10.5px] text-zinc-400 leading-relaxed font-semibold">
              <div id="doc-meta">
                <span className="font-bold text-zinc-200">Meta Marketing setup</span>
                <p className="mt-0.5 text-zinc-500 leading-normal">Define a Meta Developer App, attach the Marketing API, and generate an OAuth access token with `ads_read` permissions.</p>
              </div>

              <div id="doc-google">
                <span className="font-bold text-zinc-200">Google Ads GAQL setup</span>
                <p className="mt-0.5 text-zinc-500 leading-normal">Acquire a Developer Token from Google Ad Manager, provision Client Credentials in GCP Console, and retrieve your Customer ID.</p>
              </div>

              <div id="doc-ga4">
                <span className="font-bold text-zinc-200">Google Analytics v4 / GTM setup</span>
                <p className="mt-0.5 text-zinc-500 leading-normal">Provision an IAM Service Account, assign it the Viewer role on the Google Analytics Property ID (e.g. `properties/XXXXXXXX`), and share key JSON configurations.</p>
              </div>
            </div>
          </div>

          <div id="preview-limits-warning" className="mt-4 p-3.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-300 text-[10px] leading-relaxed font-semibold">
            <span className="font-bold flex items-center gap-1.5 mb-1 text-indigo-200">
              <CheckCircle2 size={12} /> Active Preview Constraints
            </span>
            Real live API streams require validating active network gateways. Utilizing the built-in scenario presets (eCOM, SaaS, Mobile App) is highly recommended for exploring live Gemini advisory features!
          </div>
        </div>
      </div>
    </div>
  );
}
