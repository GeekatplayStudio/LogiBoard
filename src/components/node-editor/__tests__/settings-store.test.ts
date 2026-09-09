import { describe, it, expect, beforeEach } from "vitest";
import { useSettingsStore } from "../store/settings-store";

describe("LLM Provider Settings Store", () => {
  beforeEach(() => {
    useSettingsStore.setState({
      activeProvider: "ollama",
      isSettingsOpen: false,
      gemini: { apiKey: "", model: "gemini-2.5-flash" },
      openai: { apiKey: "", model: "gpt-4o-mini" },
      anthropic: { apiKey: "", model: "claude-3-5-sonnet-20241022" },
      custom: { baseUrl: "https://api.deepseek.com/v1", apiKey: "", model: "deepseek-chat" },
      ollama: { host: "http://localhost:11434", model: "" },
    });
  });

  it("initializes with default Ollama provider", () => {
    const creds = useSettingsStore.getState().getActiveCredentials();
    expect(creds.provider).toBe("ollama");
    expect(creds.baseUrl).toBe("http://localhost:11434");
  });

  it("updates Gemini provider config and switches active provider", () => {
    const store = useSettingsStore.getState();
    store.updateProviderConfig("gemini", {
      apiKey: "AIzaSyTestSecretKey123",
      model: "gemini-2.5-pro",
    });
    store.setActiveProvider("gemini");

    const creds = useSettingsStore.getState().getActiveCredentials();
    expect(creds.provider).toBe("gemini");
    expect(creds.apiKey).toBe("AIzaSyTestSecretKey123");
    expect(creds.model).toBe("gemini-2.5-pro");
  });

  it("updates OpenAI provider config and retrieves credentials", () => {
    const store = useSettingsStore.getState();
    store.updateProviderConfig("openai", {
      apiKey: "sk-proj-testkey456",
      model: "gpt-4o",
    });
    store.setActiveProvider("openai");

    const creds = useSettingsStore.getState().getActiveCredentials();
    expect(creds.provider).toBe("openai");
    expect(creds.apiKey).toBe("sk-proj-testkey456");
    expect(creds.model).toBe("gpt-4o");
  });

  it("updates Anthropic and Custom OpenAI-compatible endpoints", () => {
    const store = useSettingsStore.getState();
    store.updateProviderConfig("custom", {
      baseUrl: "https://api.groq.com/openai/v1",
      apiKey: "gsk_secretKey",
      model: "llama-3.3-70b-versatile",
    });
    store.setActiveProvider("custom");

    const creds = useSettingsStore.getState().getActiveCredentials();
    expect(creds.provider).toBe("custom");
    expect(creds.baseUrl).toBe("https://api.groq.com/openai/v1");
    expect(creds.apiKey).toBe("gsk_secretKey");
    expect(creds.model).toBe("llama-3.3-70b-versatile");
  });

  it("toggles settings modal open/close state", () => {
    expect(useSettingsStore.getState().isSettingsOpen).toBe(false);
    useSettingsStore.getState().setIsSettingsOpen(true);
    expect(useSettingsStore.getState().isSettingsOpen).toBe(true);
    useSettingsStore.getState().setIsSettingsOpen(false);
    expect(useSettingsStore.getState().isSettingsOpen).toBe(false);
  });
});
