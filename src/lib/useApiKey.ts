"use client";

import { useSyncExternalStore } from "react";
import { API_KEY_STORAGE } from "./apiKey";

// 同一分頁內的變更通知（storage 事件只會在「其他分頁」觸發）
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return localStorage.getItem(API_KEY_STORAGE) ?? "";
}

// 伺服器端渲染時沒有 localStorage，一律視為「尚未設定」
function getServerSnapshot() {
  return null;
}

export function saveApiKey(key: string) {
  localStorage.setItem(API_KEY_STORAGE, key.trim());
  listeners.forEach((l) => l());
}

export function clearApiKey() {
  localStorage.removeItem(API_KEY_STORAGE);
  listeners.forEach((l) => l());
}

/**
 * 讀取已儲存的 API Key
 * 回傳 null 代表還在伺服器端／尚未讀到瀏覽器資料；"" 代表確定沒有設定。
 */
export function useApiKey() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
