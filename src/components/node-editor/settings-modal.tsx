"use client";

import React, { useState } from "react";
import { X, Key, Cpu, Sparkles, Globe, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSettingsStore, type LlmProviderId } from "./store/settings-store";
import { toast } from "sonner";

interface ProviderTab {
  id: LlmProviderId;
  name: string;
  badge: string;
  icon: React.ReactNode;
}

const PROVIDER_TABS: ProviderTab[] = [
  { id: "ollama", name: "Ollama", badge: "Local", icon: <Cpu className="w-4 h-4 text-emerald-400" /> },
  { id: "gemini", name: "Google Gemini", badge: "Cloud", icon: <Sparkles className="w-4 h-4 text-amber-400" /> },
  { id: "openai", name: "OpenAI", badge: "Cloud", icon: <Globe className="w-4 h-4 text-cyan-400" /> },
  { id: "anthropic", name: "Anthropic Claude", badge: "Cloud", icon: <Key className="w-4 h-4 text-purple-400" /> },
  { id: "custom", name: "Custom API", badge: "OpenAI Compatible", icon: <Globe className="w-4 h-4 text-blue-400" /> },
];

export default function SettingsModal() {
  const isSettingsOpen = useSettingsStore((s) => s.isSettingsOpen);
  const setIsSettingsOpen = useSettingsStore((s) => s.setIsSettingsOpen);
  const activeProvider = useSettingsStore((s) => s.activeProvider);
  const setActiveProvider = useSettingsStore((s) => s.setActiveProvider);

  const gemini = useSettingsStore((s) => s.gemini);
  const openai = useSettingsStore((s) => s.openai);
  const anthropic = useSettingsStore((s) => s.anthropic);
  const custom = useSettingsStore((s) => s.custom);
  const ollama = useSettingsStore((s) => s.ollama);
  const updateProviderConfig = useSettingsStore((s) => s.updateProviderConfig);

  const [selectedTab, setSelectedTab] = useState<LlmProviderId>(activeProvider);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);

  if (!isSettingsOpen) return null;

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      const creds = useSettingsStore.getState().getActiveCredentials();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/nl-build`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: "test",
          schema: [{ type: "triggerInput" }],
          provider: creds.provider,
          api_key: creds.apiKey,
          base_url: creds.baseUrl,
          model: creds.model,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        toast.error(`Connection failed: ${data.error || "Unknown error"}`);
      } else {
        toast.success(`Connection successful! Provider ${creds.provider} is ready.`);
      }
    } catch (e) {
      toast.error(`Connection test error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md animate-in fade-in duration-150 p-4">
      <div className="bg-zinc-950/95 border border-zinc-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-100">LLM Provider & Model Settings</h2>
              <p className="text-xs text-zinc-500">Configure Cloud API keys and local AI models for Build Logic</p>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left Navigation Tabs */}
          <div className="w-52 border-r border-zinc-900 p-3 space-y-1 bg-zinc-900/30 shrink-0">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider px-2 block mb-2">Providers</span>
            {PROVIDER_TABS.map((tab) => {
              const isSelected = selectedTab === tab.id;
              const isActive = activeProvider === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? "bg-zinc-800 text-zinc-100 border border-zinc-700 shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {tab.icon}
                    <span>{tab.name}</span>
                  </div>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Provider Configuration Panel */}
          <div className="flex-1 p-6 overflow-y-auto space-y-5">
            {/* Active Provider Indicator */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-900">
              <div>
                <span className="text-xs font-bold text-zinc-200 block">
                  {PROVIDER_TABS.find((t) => t.id === selectedTab)?.name}
                </span>
                <span className="text-[11px] text-zinc-500">
                  {selectedTab === activeProvider ? "Currently selected as active builder" : "Click button to activate"}
                </span>
              </div>
              <Button
                size="sm"
                variant={selectedTab === activeProvider ? "secondary" : "default"}
                className="text-xs h-7 cursor-pointer"
                onClick={() => {
                  setActiveProvider(selectedTab);
                  toast.success(`Active provider set to ${PROVIDER_TABS.find((t) => t.id === selectedTab)?.name}`);
                }}
              >
                {selectedTab === activeProvider ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
                    Active Provider
                  </>
                ) : (
                  "Set Active"
                )}
              </Button>
            </div>

            {/* Provider-Specific Form Fields */}
            {selectedTab === "ollama" && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">Ollama Server Host URL</label>
                  <Input
                    value={ollama.host}
                    onChange={(e) => updateProviderConfig("ollama", { host: e.target.value })}
                    placeholder="http://localhost:11434"
                    className="h-8 text-xs bg-zinc-900/60 border-zinc-800"
                  />
                  <p className="text-[10px] text-zinc-500 mt-1">Default is http://localhost:11434</p>
                </div>
              </div>
            )}

            {selectedTab === "gemini" && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">Google Gemini API Key</label>
                  <div className="relative">
                    <Input
                      type={showKey ? "text" : "password"}
                      value={gemini.apiKey}
                      onChange={(e) => updateProviderConfig("gemini", { apiKey: e.target.value })}
                      placeholder="AIzaSy..."
                      className="h-8 text-xs bg-zinc-900/60 border-zinc-800 pr-9 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                    >
                      {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">Model Name</label>
                  <Input
                    value={gemini.model}
                    onChange={(e) => updateProviderConfig("gemini", { model: e.target.value })}
                    placeholder="gemini-2.5-flash"
                    className="h-8 text-xs bg-zinc-900/60 border-zinc-800"
                  />
                  <p className="text-[10px] text-zinc-500 mt-1">Options: gemini-2.5-flash, gemini-2.5-pro, gemini-1.5-pro</p>
                </div>
              </div>
            )}

            {selectedTab === "openai" && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">OpenAI API Key</label>
                  <div className="relative">
                    <Input
                      type={showKey ? "text" : "password"}
                      value={openai.apiKey}
                      onChange={(e) => updateProviderConfig("openai", { apiKey: e.target.value })}
                      placeholder="sk-..."
                      className="h-8 text-xs bg-zinc-900/60 border-zinc-800 pr-9 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                    >
                      {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">Model Name</label>
                  <Input
                    value={openai.model}
                    onChange={(e) => updateProviderConfig("openai", { model: e.target.value })}
                    placeholder="gpt-4o-mini"
                    className="h-8 text-xs bg-zinc-900/60 border-zinc-800"
                  />
                  <p className="text-[10px] text-zinc-500 mt-1">Options: gpt-4o-mini, gpt-4o, o3-mini</p>
                </div>
              </div>
            )}

            {selectedTab === "anthropic" && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">Anthropic Claude API Key</label>
                  <div className="relative">
                    <Input
                      type={showKey ? "text" : "password"}
                      value={anthropic.apiKey}
                      onChange={(e) => updateProviderConfig("anthropic", { apiKey: e.target.value })}
                      placeholder="sk-ant-..."
                      className="h-8 text-xs bg-zinc-900/60 border-zinc-800 pr-9 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey(!showKey)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                    >
                      {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">Model Name</label>
                  <Input
                    value={anthropic.model}
                    onChange={(e) => updateProviderConfig("anthropic", { model: e.target.value })}
                    placeholder="claude-3-5-sonnet-20241022"
                    className="h-8 text-xs bg-zinc-900/60 border-zinc-800"
                  />
                </div>
              </div>
            )}

            {selectedTab === "custom" && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">API Base URL</label>
                  <Input
                    value={custom.baseUrl}
                    onChange={(e) => updateProviderConfig("custom", { baseUrl: e.target.value })}
                    placeholder="https://api.deepseek.com/v1"
                    className="h-8 text-xs bg-zinc-900/60 border-zinc-800 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">API Key (Optional)</label>
                  <Input
                    type={showKey ? "text" : "password"}
                    value={custom.apiKey}
                    onChange={(e) => updateProviderConfig("custom", { apiKey: e.target.value })}
                    placeholder="Bearer token or API key"
                    className="h-8 text-xs bg-zinc-900/60 border-zinc-800 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 font-medium block mb-1.5">Model Name</label>
                  <Input
                    value={custom.model}
                    onChange={(e) => updateProviderConfig("custom", { model: e.target.value })}
                    placeholder="deepseek-chat"
                    className="h-8 text-xs bg-zinc-900/60 border-zinc-800"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-zinc-900 bg-zinc-900/40 flex items-center justify-between">
          <Button
            size="sm"
            variant="outline"
            onClick={handleTestConnection}
            disabled={testing}
            className="text-xs h-8 border-zinc-800 hover:bg-zinc-800 cursor-pointer"
          >
            {testing ? "Testing..." : "Test Connection"}
          </Button>
          <Button
            size="sm"
            onClick={() => setIsSettingsOpen(false)}
            className="text-xs h-8 bg-gradient-to-r from-amber-500 to-orange-600 text-zinc-950 font-bold hover:brightness-110 cursor-pointer"
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
