import { create } from "zustand";

export type LlmProviderId = "ollama" | "gemini" | "openai" | "anthropic" | "custom";

export interface ProviderMetadata {
  id: LlmProviderId;
  label: string;
  defaultModel: string;
  models: string[];
}

export interface SettingsState {
  activeProvider: LlmProviderId;
  isSettingsOpen: boolean;

  gemini: { apiKey: string; model: string };
  openai: { apiKey: string; model: string };
  anthropic: { apiKey: string; model: string };
  custom: { baseUrl: string; apiKey: string; model: string };
  ollama: { host: string; model: string };

  setActiveProvider: (provider: LlmProviderId) => void;
  setIsSettingsOpen: (open: boolean) => void;
  updateProviderConfig: (
    provider: LlmProviderId,
    patch: { apiKey?: string; baseUrl?: string; model?: string; host?: string }
  ) => void;
  getActiveCredentials: () => {
    provider: LlmProviderId;
    apiKey: string;
    baseUrl: string;
    model: string;
  };
}

const STORAGE_KEY = "logitensor_llm_settings_v1";

const DEFAULT_SETTINGS = {
  activeProvider: "ollama" as LlmProviderId,
  isSettingsOpen: false,
  gemini: { apiKey: "", model: "gemini-2.5-flash" },
  openai: { apiKey: "", model: "gpt-4o-mini" },
  anthropic: { apiKey: "", model: "claude-3-5-sonnet-20241022" },
  custom: { baseUrl: "https://api.deepseek.com/v1", apiKey: "", model: "deepseek-chat" },
  ollama: { host: "http://localhost:11434", model: "" },
};

function loadStoredSettings() {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed, isSettingsOpen: false };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(state: Partial<SettingsState>) {
  if (typeof window === "undefined") return;
  try {
    const payload = {
      activeProvider: state.activeProvider,
      gemini: state.gemini,
      openai: state.openai,
      anthropic: state.anthropic,
      custom: state.custom,
      ollama: state.ollama,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // LocalStorage quota or unavailable
  }
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...loadStoredSettings(),

  setActiveProvider: (provider) => {
    set({ activeProvider: provider });
    saveSettings(get());
  },

  setIsSettingsOpen: (open) => set({ isSettingsOpen: open }),

  updateProviderConfig: (provider, patch) => {
    set((state) => {
      const current = state[provider];
      const updated = { ...current, ...patch };
      const nextState = { ...state, [provider]: updated };
      saveSettings(nextState);
      return { [provider]: updated };
    });
  },

  getActiveCredentials: () => {
    const s = get();
    const p = s.activeProvider;
    if (p === "gemini") {
      return { provider: p, apiKey: s.gemini.apiKey, baseUrl: "", model: s.gemini.model };
    }
    if (p === "openai") {
      return { provider: p, apiKey: s.openai.apiKey, baseUrl: "", model: s.openai.model };
    }
    if (p === "anthropic") {
      return { provider: p, apiKey: s.anthropic.apiKey, baseUrl: "", model: s.anthropic.model };
    }
    if (p === "custom") {
      return { provider: p, apiKey: s.custom.apiKey, baseUrl: s.custom.baseUrl, model: s.custom.model };
    }
    return { provider: "ollama", apiKey: "", baseUrl: s.ollama.host, model: s.ollama.model };
  },
}));
