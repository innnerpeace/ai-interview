"use client";

import Link from "next/link";
import { useState } from "react";
import { maskKey } from "@/lib/apiKey";
import { clearApiKey, saveApiKey, useApiKey } from "@/lib/useApiKey";

export default function SettingsPage() {
  const savedKey = useApiKey();
  const [draft, setDraft] = useState("");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const key = draft.trim();
    if (!key) return;
    if (!key.startsWith("sk-")) {
      setMessage({ type: "error", text: "OpenAI API Key 通常以「sk-」開頭，請確認是否貼對。" });
      return;
    }
    saveApiKey(key);
    setDraft("");
    setShow(false);
    setMessage({ type: "ok", text: "已儲存！現在可以開始模擬面試了。" });
  }

  function handleClear() {
    clearApiKey();
    setMessage({ type: "ok", text: "已從這個瀏覽器移除 API Key。" });
  }

  return (
    <main className="relative flex flex-1 flex-col">
      <div className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-96 [mask-image:linear-gradient(to_bottom,black,transparent)]" />

      <div className="relative mx-auto w-full max-w-2xl px-5 py-12">
        <p className="text-sm font-medium text-blue-600">設定</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">
          OpenAI <span className="text-gradient">API Key</span>
        </h1>
        <p className="mt-3 leading-relaxed text-slate-600">
          MockMate 採用 BYOK（Bring Your Own Key）模式：使用你自己的 OpenAI API Key 呼叫模型，費用由你的 OpenAI 帳戶計算。
        </p>

        {/* 目前狀態 */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className={`size-2.5 rounded-full ${
                  savedKey ? "bg-emerald-500" : savedKey === "" ? "bg-slate-300" : "bg-slate-200"
                }`}
              />
              <div>
                <div className="text-sm font-medium text-slate-800">
                  {savedKey ? "已設定 API Key" : savedKey === "" ? "尚未設定 API Key" : "讀取中…"}
                </div>
                {savedKey && (
                  <div className="mt-0.5 font-mono text-xs text-slate-500">{maskKey(savedKey)}</div>
                )}
              </div>
            </div>
            {savedKey && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleClear}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  移除
                </button>
                <Link
                  href="/interview"
                  className="rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/20"
                >
                  開始面試 →
                </Link>
              </div>
            )}
          </div>

          {/* 輸入表單 */}
          <form onSubmit={handleSave} className="mt-6 border-t border-slate-200/80 pt-6">
            <label htmlFor="api-key" className="text-sm font-medium text-slate-800">
              {savedKey ? "更換 API Key" : "輸入 API Key"}
            </label>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-100">
              <input
                id="api-key"
                type={show ? "text" : "password"}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setMessage(null);
                }}
                placeholder="sk-..."
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent px-2.5 py-2 font-mono text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                {show ? "隱藏" : "顯示"}
              </button>
              <button
                type="submit"
                disabled={!draft.trim()}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                儲存
              </button>
            </div>
            {message && (
              <p
                className={`mt-3 text-sm ${
                  message.type === "ok" ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {message.text}
              </p>
            )}
            <p className="mt-3 text-xs text-slate-500">
              還沒有金鑰？到{" "}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline-offset-2 hover:underline"
              >
                OpenAI Platform
              </a>{" "}
              建立一組。
            </p>
          </form>
        </div>

        {/* 隱私說明 */}
        <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/60 p-6">
          <h2 className="font-semibold text-slate-800">你的金鑰怎麼被使用？</h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
            <li className="flex gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-500" />
              金鑰只儲存在<strong className="font-medium text-slate-800">這個瀏覽器的 localStorage</strong>，換瀏覽器或清除網站資料就需要重新輸入。
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-500" />
              面試時，金鑰會隨請求送到我們的伺服器，僅用於轉呼叫 OpenAI，伺服器不會儲存或記錄。
            </li>
            <li className="flex gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-blue-500" />
              在公用電腦上使用後，記得按「移除」清除金鑰。
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
