import React, { useState } from 'react';
import { Tag, AlertTriangle, ShieldCheck, RefreshCw, Terminal, PlayCircle, Clock } from 'lucide-react';
import { GTMTag } from '../types';

interface GTMPanelProps {
  tags: GTMTag[];
}

export default function GTMPanel({ tags }: GTMPanelProps) {
  const [simulationLogs, setSimulationLogs] = useState<{ time: string; event: string; tag: string; latency: number }[]>([
    { time: '12:54:02', event: 'gtm.js (Load)', tag: 'GTM Container Initialized', latency: 45 },
    { time: '12:54:03', event: 'config.ga4', tag: 'GA4 Core Pageview configuration', latency: 12 },
    { time: '12:54:05', event: 'fb_pixel.load', tag: 'Meta Pixel Core Tag & Click listener', latency: 15 },
  ]);

  const [activeEvent, setActiveEvent] = useState<string>('add_to_cart');
  const [firing, setFiring] = useState(false);

  const handleSimulateEvent = () => {
    setFiring(true);
    setTimeout(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      let newLog = { time: timeStr, event: 'custom_event', tag: '', latency: 0 };
      
      switch (activeEvent) {
        case 'add_to_cart':
          newLog = { time: timeStr, event: 'ecommerce.add_to_cart', tag: 'GA4 Purchase Conversion push', latency: 22 };
          break;
        case 'lead_submit':
          newLog = { time: timeStr, event: 'lead.submit_form', tag: 'Google Ads Purchase Tag Integration', latency: 42 };
          break;
        case 'app_install':
          newLog = { time: timeStr, event: 'app.install_linker', tag: 'Google Ads Conversion Linker (App Install)', latency: 15 };
          break;
        default:
          newLog = { time: timeStr, event: 'gtm.click', tag: 'Meta Pixel Core Tag & Click listener', latency: 8 };
      }

      setSimulationLogs(prev => [newLog, ...prev]);
      setFiring(false);
    }, 600);
  };

  const getStatusStyle = (status: 'healthy' | 'warning' | 'failed') => {
    switch (status) {
      case 'healthy':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/20',
          text: 'text-emerald-300',
          dot: 'bg-emerald-400',
          icon: ShieldCheck,
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 border-amber-500/20',
          text: 'text-amber-300',
          dot: 'bg-amber-400',
          icon: AlertTriangle,
        };
      case 'failed':
        return {
          bg: 'bg-rose-500/10 border-rose-500/20',
          text: 'text-rose-300',
          dot: 'bg-rose-400',
          icon: AlertTriangle,
        };
    }
  };

  return (
    <div id="gtm-panel-wrapper" className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
      {/* 2/3 Column: Tag Core Health Registers */}
      <div id="gtm-tags-column" className="lg:col-span-2 bg-[#0c0c0e]/60 border border-white/5 rounded-xl shadow-sm p-6">
        <div id="gtm-section-header" className="flex items-center justify-between mb-5 border-b border-white/5 pb-4">
          <div>
            <h3 id="gtm-section-title" className="text-sm font-semibold text-zinc-100">Pixel Tag Loaded Register</h3>
            <p id="gtm-section-subtitle" className="text-xs text-zinc-500">Verifies data layer loads, tag load latencies, and browser payload errors</p>
          </div>
          <div id="gtm-count-badge" className="bg-zinc-900 border border-white/5 text-zinc-400 px-3 py-1 rounded-full text-xs font-mono font-bold">
            GTM-WMX825
          </div>
        </div>

        {/* Tags List */}
        <div id="gtm-tags-grid" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tags.map((tag) => {
            const styles = getStatusStyle(tag.status);
            const StatusIcon = styles.icon;

            return (
              <div
                key={tag.id}
                id={`gtm-tag-card-${tag.id}`}
                className={`border rounded-xl p-4 transition-all hover:border-white/10 ${styles.bg}`}
              >
                <div id={`gtm-tag-header-${tag.id}`} className="flex items-start justify-between mb-2">
                  <div id={`gtm-tag-meta-${tag.id}`}>
                    <h4 id={`gtm-tag-name-${tag.id}`} className="text-xs font-bold text-zinc-100 leading-tight">
                      {tag.name}
                    </h4>
                    <span id={`gtm-tag-type-${tag.id}`} className="text-[10px] text-zinc-500 font-mono mt-0.5 block uppercase tracking-wider font-semibold">
                      {tag.type}
                    </span>
                  </div>
                  <span
                    id={`gtm-tag-badge-${tag.id}`}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${styles.text}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
                    <span className="capitalize">{tag.status}</span>
                  </span>
                </div>

                <div id={`gtm-tag-metrics-${tag.id}`} className="flex items-center justify-between mt-3 text-[10px] font-medium text-zinc-450 border-t border-white/5 pt-2">
                  <span id={`gtm-tag-latency-${tag.id}`} className="flex items-center gap-1">
                    <Clock size={11} className="text-zinc-500" />
                    <span>Load Latency: <strong className="font-mono text-zinc-300">{tag.latency}ms</strong></span>
                  </span>
                  <span id={`gtm-tag-trigger-${tag.id}`} className="text-zinc-500">
                    Load event: <strong className="text-zinc-450">{tag.lastTriggered}</strong>
                  </span>
                </div>

                {tag.details && (
                  <p id={`gtm-tag-details-${tag.id}`} className="mt-2 text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-300 p-2 rounded line-clamp-2 leading-relaxed font-semibold">
                    Diagnostic: {tag.details}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 1/3 Column: Diagnostic Logs & Event Simulator */}
      <div id="gtm-terminal-column" className="bg-[#0c0c0e]/60 text-zinc-200 rounded-xl shadow-xl p-6 flex flex-col justify-between border border-white/5 h-full min-h-[460px]">
        {/* Terminal Header */}
        <div id="terminal-header" className="mb-4">
          <div id="terminal-status" className="flex items-center gap-2 mb-1.5">
            <Terminal size={14} className="text-indigo-400" />
            <span id="terminal-title" className="text-xs font-bold font-mono tracking-wider uppercase text-indigo-400">dataLayer Event Logger</span>
          </div>
          <p id="terminal-desc" className="text-[10px] text-zinc-500 font-semibold">Capture custom diagnostic push arrays triggered locally on viewport actions</p>
        </div>

        {/* Interactive Event Fire Panel */}
        <div id="terminal-simulation-controls" className="bg-[#121215]/80 border border-white/5 rounded-xl p-3.5 mb-4">
          <label id="sim-control-label" className="text-[10px] font-mono text-zinc-500 block mb-2 uppercase tracking-wide font-bold">
            Choose Custom Funnel Event:
          </label>
          <div id="sim-control-select-box" className="space-y-1.5 mb-3">
            <button
              id="sim-flow-add-to-cart"
              onClick={() => setActiveEvent('add_to_cart')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold font-mono transition-colors flex items-center justify-between ${
                activeEvent === 'add_to_cart' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40' : 'bg-zinc-900 text-zinc-455 border border-transparent hover:bg-zinc-850'
              }`}
            >
              <span>🛒 add_to_cart</span>
              <span className="text-[9px] text-zinc-500 font-semibold">E-Commerce conversion</span>
            </button>
            <button
              id="sim-flow-lead-submit"
              onClick={() => setActiveEvent('lead_submit')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold font-mono transition-colors flex items-center justify-between ${
                activeEvent === 'lead_submit' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40' : 'bg-zinc-900 text-zinc-455 border border-transparent hover:bg-zinc-850'
              }`}
            >
              <span>📝 lead.submit_form</span>
              <span className="text-[9px] text-zinc-500 font-semibold">Lead booking</span>
            </button>
            <button
              id="sim-flow-app-install"
              onClick={() => setActiveEvent('app_install')}
              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold font-mono transition-colors flex items-center justify-between ${
                activeEvent === 'app_install' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40' : 'bg-zinc-900 text-zinc-455 border border-transparent hover:bg-zinc-850'
              }`}
            >
              <span>📱 app.install_linker</span>
              <span className="text-[9px] text-zinc-500 font-semibold">Firebase sync</span>
            </button>
          </div>

          <button
            id="sim-trigger-button"
            onClick={handleSimulateEvent}
            disabled={firing}
            className="w-full bg-white hover:bg-zinc-150 text-zinc-950 font-bold py-2.5 px-3 rounded-lg text-xs transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5"
          >
            <PlayCircle size={14} className={firing ? 'animate-spin' : ''} />
            <span>{firing ? 'Firing Pixel Payload...' : 'Fire Event Simulation'}</span>
          </button>
        </div>

        {/* Terminal Print Log Output */}
        <div id="terminal-screen" className="flex-1 bg-zinc-950/80 border border-white/5 rounded-xl p-3 overflow-y-auto font-mono text-[10px] leading-relaxed max-h-[220px] shadow-inner space-y-2 select-text">
          {simulationLogs.map((log, idx) => (
            <div key={`log-${idx}`} id={`terminal-log-${idx}`} className="border-b border-white/5 pb-1.5 last:border-0">
              <span id={`log-time-${idx}`} className="text-zinc-600">[{log.time}]</span>{' '}
              <span id={`log-event-${idx}`} className="text-indigo-400 font-bold">{log.event}</span>{' '}
              <span id={`log-tag-${idx}`} className="text-emerald-400 font-semibold">→ {log.tag}</span>{' '}
              <span id={`log-lat-${idx}`} className="text-amber-400">({log.latency}ms)</span>
              {/* Mocking the dynamic push object parameters */}
              <div id={`log-raw-json-${idx}`} className="text-zinc-600 pl-4 mt-0.5 text-[9px] select-all leading-normal text-wrap font-mono truncate">
                {`dataLayer.push({ event: "${log.event}", triggerMs: ${log.latency}, containerId: "GTM-WMX825" })`}
              </div>
            </div>
          ))}
          <div id="terminal-awaiting" className="text-[9px] text-zinc-700 italic select-none">
            ● Awaiting viewport click signals...
          </div>
        </div>
      </div>
    </div>
  );
}
