import React, { useState, useRef, useEffect } from 'react';
import { Brain, X, Send, Copy, Check, Sparkles, RefreshCw, ChevronLeft } from 'lucide-react';
import { DashboardData, Message, ApiCredentials } from '../types';
import { QUICK_CHIPS } from '../data';

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  dashboardData: DashboardData;
  credentials: ApiCredentials;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

export default function AIAssistant({
  isOpen,
  onClose,
  dashboardData,
  credentials,
  messages,
  setMessages
}: AIAssistantProps) {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const loadingPhrases = [
    "Compiling multichannel active campaign data...",
    "Gemini examining Meta Ads ROAS multipliers...",
    "Querying Google Tag Manager health latencies...",
    "Formulating strategic media adjustment plan..."
  ];

  // Rotate helpful mock status descriptors during remote query actions
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingPhrases.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [loading]);

  // Scroll to bottom when message tree grows
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: `m-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputText('');
    setLoading(true);

    try {
      // Call standard server-side endpoint proxying Gemini key safely
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: newMessages,
          dashboardData,
          credentials
        })
      });

      if (!response.ok) {
        throw new Error('Connection with strategic media server lost.');
      }

      const data = await response.json();
      
      const assistantMsg: Message = {
        id: `m-${Date.now() + 1}`,
        sender: 'assistant',
        text: data.text || "I was unable to analyze the data. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (e: any) {
      const errorMsg: Message = {
        id: `m-${Date.now() + 1}`,
        sender: 'assistant',
        text: `⚠️ **AdIntel Connection Fault**: ${e.message}. Please verify your network parameters or API credentials.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  if (!isOpen) {
    return (
      <button
        id="floating-chat-trigger"
        onClick={onClose} // acts as open callback when folded
        className="fixed bottom-6 right-6 bg-gradient-to-tr from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white p-4 rounded-full shadow-2xl flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-105 active:scale-95 group z-40"
      >
        <Brain className="animate-pulse" size={24} />
        <span className="text-sm font-semibold max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300">
          Consult AI
        </span>
      </button>
    );
  }

  return (
    <div
      id="ai-assistant-drawer"
      className="fixed right-0 top-0 bottom-0 w-96 bg-[#0c0c0e] border-l border-white/5 shadow-2xl flex flex-col z-45 transition-transform duration-300 transform translate-x-0"
    >
      {/* Drawer Header */}
      <div id="ai-drawer-header" className="px-5 py-4 border-b border-white/5 bg-[#050507] flex items-center justify-between">
        <div id="ai-drawer-title-box" className="flex items-center gap-2">
          <div className="bg-indigo-500/10 border border-indigo-500/30 p-1.5 rounded-xl text-indigo-400">
            <Brain size={18} />
          </div>
          <div>
            <h3 id="ai-drawer-title" className="text-sm font-bold text-zinc-100">AdIntel Media Advisor</h3>
            <p id="ai-drawer-status" className="text-[10px] text-indigo-400 font-mono flex items-center gap-1 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
              <span>Ready — gemini-3.5-flash</span>
            </p>
          </div>
        </div>
        <button
          id="btn-close-ai"
          onClick={onClose}
          className="text-zinc-400 hover:text-white hover:bg-zinc-800/40 p-1.5 rounded-lg transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Messages Thread */}
      <div id="ai-messages-thread" className="flex-1 overflow-y-auto px-4 py-5 space-y-4 bg-[#050507]/90 select-text">
        {/* Static Greeting Message */}
        <div id="msg-greeting" className="bg-[#0c0c0e]/60 border border-white/5 p-4 rounded-xl">
          <p className="text-xs text-zinc-300 leading-relaxed">
            Hello! I am your **AdIntel AI Partner**. I have full server-side connectivity to your dashboard parameters. 
          </p>
          <p className="text-xs text-zinc-500 mt-2 font-semibold">
            Ask me to optimize campaign budgets, forecast conversions, split-test copies, or audit loading issues with Google Tag Manager tags.
          </p>
        </div>

        {/* Dynamic Messages History */}
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              id={`chat-msg-${msg.id}`}
              className={`flex flex-col max-w-[85%] ${isUser ? 'ml-auto items-end' : 'mr-auto items-start'}`}
            >
              {/* Message bubble card */}
              <div
                id={`chat-bubble-${msg.id}`}
                className={`p-3 rounded-xl relative group border ${
                  isUser
                    ? 'bg-indigo-600 text-white border-indigo-500/20 rounded-tr-none text-xs'
                    : 'bg-[#121215] text-zinc-200 border-white/5 rounded-tl-none font-medium text-xs'
                }`}
              >
                {/* Parse Markdown-like simple bold lines for clean formatting */}
                <p id={`msg-text-${msg.id}`} className="text-xs leading-relaxed whitespace-pre-wrap select-text font-medium">
                  {msg.text.split('\n').map((line, i) => {
                    // Simple inline bold replacement (**text**)
                    let formatted = line;
                    const regex = /\*\*(.*?)\*\*/g;
                    let match;
                    const parts: React.ReactNode[] = [];
                    let lastIndex = 0;

                    while ((match = regex.exec(line)) !== null) {
                      if (match.index > lastIndex) {
                        parts.push(line.substring(lastIndex, match.index));
                      }
                      parts.push(<strong key={`bold-${match.index}`} className="font-bold text-indigo-400">{match[1]}</strong>);
                      lastIndex = regex.lastIndex;
                    }
                    if (lastIndex < line.length) {
                      parts.push(line.substring(lastIndex));
                    }

                    return (
                      <span key={`line-${i}`} className="block">
                        {parts.length > 0 ? parts : line}
                      </span>
                    );
                  })}
                </p>

                {/* Micro Actions Menu inside message */}
                {!isUser && (
                  <button
                    id={`btn-copy-${msg.id}`}
                    onClick={() => handleCopyText(msg.text, msg.id)}
                    className="absolute right-2 bottom-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-950 border border-white/5 p-1 rounded-md text-zinc-400 hover:text-white cursor-pointer animate-fade-in"
                    title="Copy response body"
                  >
                    {copiedId === msg.id ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                  </button>
                )}
              </div>

              {/* Timestamp label */}
              <span id={`msg-time-${msg.id}`} className="text-[9px] font-mono text-zinc-650 mt-1 select-none font-semibold">
                {msg.sender === 'user' ? 'Client' : 'AI Companion'} • {msg.timestamp}
              </span>
            </div>
          );
        })}

        {/* Loading status card */}
        {loading && (
          <div id="advisor-loading-card" className="flex flex-col max-w-[80%] mr-auto items-start space-y-1.5">
            <div id="ai-loading-bubble" className="p-3 bg-zinc-900 text-zinc-300 border border-white/5 rounded-xl rounded-tl-none w-full animate-pulse flex items-center gap-3">
              <RefreshCw size={14} className="animate-spin text-indigo-400" />
              <span id="ai-loading-phrase" className="text-xs italic font-medium">
                {loadingPhrases[loadingStep]}
              </span>
            </div>
          </div>
        )}

        <div id="anchor" ref={chatEndRef} />
      </div>

      {/* Suggested Quick Question Chips Tray */}
      <div id="chips-tray" className="p-3 border-t border-white/5 bg-[#050507]">
        <label id="chips-tray-label" className="text-[10px] font-sans text-zinc-500 tracking-wider uppercase block mb-1.5 px-1 font-bold">
          Quick Audit Scripts:
        </label>
        <div id="chips-grid" className="flex gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-none select-none">
          {QUICK_CHIPS.map((chip, idx) => (
            <button
              key={`chip-${idx}`}
              id={`quick-chip-${idx}`}
              onClick={() => handleSendMessage(chip)}
              disabled={loading}
              className="px-2.5 py-1.5 rounded-lg bg-[#0c0c0e] hover:bg-zinc-900 text-[10px] text-zinc-300 border border-white/5 hover:border-white/10 font-bold flex-shrink-0 cursor-pointer transition-colors max-w-xs truncate"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Prompt prompt-input Form */}
      <div id="ai-prompt-input-panel" className="p-4 border-t border-white/4 bg-[#050507]">
        <form
          id="prompt-input-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="flex items-center gap-2 bg-zinc-900/60 border border-white/5 rounded-xl px-3 py-2.5 focus-within:border-indigo-500 transition-colors"
        >
          <input
            id="prompt-input-field"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            placeholder="Type strategic question or campaign query..."
            className="flex-1 bg-transparent text-xs text-zinc-200 placeholder-zinc-550 outline-none"
          />
          <button
            id="btn-prompt-send"
            type="submit"
            disabled={!inputText.trim() || loading}
            className="text-indigo-400 hover:text-indigo-300 disabled:text-zinc-750 transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center justify-center p-1"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
