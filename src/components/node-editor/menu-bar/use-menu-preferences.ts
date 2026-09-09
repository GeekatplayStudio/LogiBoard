"use client";

import { useSyncExternalStore } from "react";
import { getRecentFiles, subscribeToRecentFiles, type RecentFile } from "@/lib/recent-files";

const TARGET_STORAGE_KEY = "logitensor-code-target";
const subscribeRecent = (notify: () => void) => subscribeToRecentFiles(notify);
const recentSnapshot = () => JSON.stringify(getRecentFiles());
const emptyRecentSnapshot = () => "[]";
const defaultTarget = () => "typescript";
const targetSnapshot = () => {
  try {
    return window.localStorage.getItem(TARGET_STORAGE_KEY) || defaultTarget();
  } catch {
    return defaultTarget();
  }
};
const subscribeTarget = (notify: () => void) => {
  window.addEventListener("storage", notify);
  window.addEventListener("logitensor:target-changed", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("logitensor:target-changed", notify);
  };
};

export function useRecentMenuFiles(): RecentFile[] {
  return JSON.parse(useSyncExternalStore(subscribeRecent, recentSnapshot, emptyRecentSnapshot));
}

export function useMenuCodeTarget() {
  return useSyncExternalStore(subscribeTarget, targetSnapshot, defaultTarget);
}

export function setMenuCodeTarget(id: string) {
  window.localStorage.setItem(TARGET_STORAGE_KEY, id);
  window.dispatchEvent(new CustomEvent("logitensor:target-changed", { detail: id }));
}
