"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Evaluation } from "../api/interview/route";
import { API_KEY_HEADER } from "@/lib/apiKey";
import { useApiKey } from "@/lib/useApiKey";

type ChatMessage = { role: "interviewer" | "candidate"; content: string };

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 disabled:opacity-50";

const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:shadow-blue-500/35 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";

function InterviewerAvatar() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-400 text-xs font-bold text-white">
      AI
    </span>
  );
}

/** 分數圓環 */
function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-36">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <defs>
          <linearGradient id="score" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="55%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={r} stroke="#e2e8f0" strokeWidth="10" fill="none" />
        <circle
          cx="60"
          cy="60"
          r={r}
          stroke="url(#score)"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          className="transition-[stroke-dashoffset] duration-1000"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="text-4xl font-bold">{score}</div>
          <div className="text-xs text-slate-500">/ 100</div>
        </div>
      </div>
    </div>
  );
}

export default function InterviewPage() {
  const apiKey = useApiKey();
  const [needsKey, setNeedsKey] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(3);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, evaluation]);

  async function callInterview(history: ChatMessage[]) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // BYOK：帶上使用者存在瀏覽器裡的 OpenAI API Key
          [API_KEY_HEADER]: apiKey ?? "",
        },
        body: JSON.stringify({ jobDescription, messages: history, totalQuestions }),
      });
      const data = await res.json();
      // 401 代表金鑰沒設定或無效，顯示前往設定的連結
      setNeedsKey(res.status === 401);
      if (!res.ok) throw new Error(data.error ?? "發生錯誤");

      if (data.done) {
        setEvaluation(data.evaluation);
      } else {
        setMessages([...history, { role: "interviewer", content: data.question }]);
        setQuestionNumber(data.questionNumber);
        setTotalQuestions(data.totalQuestions);
      }
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "發生錯誤");
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function start() {
    if (!jobDescription.trim()) return;
    setStarted(true);
    const ok = await callInterview([]);
    if (!ok) setStarted(false);
  }

  async function submitAnswer() {
    if (!answer.trim() || loading) return;
    const history: ChatMessage[] = [...messages, { role: "candidate", content: answer.trim() }];
    setMessages(history);
    setAnswer("");
    const ok = await callInterview(history);
    if (!ok) {
      // 失敗時還原，讓使用者重新送出
      setMessages(messages);
      setAnswer(history[history.length - 1].content);
    }
  }

  function reset() {
    setStarted(false);
    setMessages([]);
    setAnswer("");
    setEvaluation(null);
    setError("");
    setQuestionNumber(0);
  }

  const answeredAll =
    messages.filter((m) => m.role === "candidate").length >= totalQuestions;

  return (
    <main className="relative flex flex-1 flex-col">
      <div className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-96 [mask-image:linear-gradient(to_bottom,black,transparent)]" />

      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-12">
        {!started ? (
          /* ===== 設定畫面 ===== */
          <section>
            <p className="text-sm font-medium text-blue-600">新的模擬面試</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight">
              這次要面試<span className="text-gradient">什麼職位</span>？
            </h1>
            <p className="mt-3 text-slate-600">
              貼上職缺描述，AI 面試官會問你 {totalQuestions} 題，結束後給出評分、逐題點評與參考解答。
            </p>

            {apiKey === "" && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-4">
                <div className="text-sm leading-relaxed text-amber-900">
                  <span className="font-semibold">尚未設定 OpenAI API Key。</span>
                  本服務使用你自己的金鑰呼叫模型，請先到設定頁輸入。
                </div>
                <Link
                  href="/settings"
                  className="shrink-0 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600"
                >
                  前往設定
                </Link>
              </div>
            )}

            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 backdrop-blur">
              <label htmlFor="jd" className="text-sm font-medium text-slate-800">
                職缺描述
              </label>
              <textarea
                id="jd"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={10}
                placeholder="例如：前端工程師，熟悉 React / Next.js，具備 TypeScript 經驗……"
                className={`${inputClass} mt-3 p-4 leading-relaxed`}
              />

              <div className="mt-6">
                <div className="text-sm font-medium text-slate-800">題數</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTotalQuestions(n)}
                      aria-pressed={totalQuestions === n}
                      className={`size-10 rounded-xl border text-sm font-medium transition ${
                        totalQuestions === n
                          ? "border-blue-500 bg-blue-600 text-white shadow-md shadow-blue-500/20"
                          : "border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                  {needsKey && (
                    <Link href="/settings" className="ml-2 font-medium underline underline-offset-2">
                      前往設定
                    </Link>
                  )}
                </p>
              )}

              <div className="mt-8 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500">對話不會被儲存</span>
                <button
                  onClick={start}
                  disabled={!jobDescription.trim() || !apiKey || loading}
                  className={`${primaryBtn} px-6 py-3`}
                >
                  開始面試 →
                </button>
              </div>
            </div>
          </section>
        ) : (
          /* ===== 面試中 / 結果 ===== */
          <section className="flex flex-1 flex-col gap-6">
            {!evaluation && (
              <div className="flex items-center gap-4 text-sm">
                <span className="font-medium text-slate-700">
                  第 <span className="text-blue-600">{Math.max(questionNumber, 1)}</span> /{" "}
                  {totalQuestions} 題
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-500 transition-all duration-500"
                    style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-5">
              {messages.map((m, i) =>
                m.role === "interviewer" ? (
                  <div key={i} className="flex max-w-[88%] gap-3">
                    <InterviewerAvatar />
                    <div className="whitespace-pre-wrap rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white/90 px-4 py-3 leading-relaxed text-slate-800">
                      {m.content}
                    </div>
                  </div>
                ) : (
                  <div
                    key={i}
                    className="ml-auto max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-gradient-to-br from-blue-600 to-sky-500 px-4 py-3 leading-relaxed font-medium text-white"
                  >
                    {m.content}
                  </div>
                ),
              )}
              {loading && (
                <div className="flex items-center gap-3">
                  <InterviewerAvatar />
                  <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white/90 px-4 py-3 text-sm text-slate-600">
                    <span className="flex gap-1">
                      <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
                      <span className="size-1.5 animate-bounce rounded-full bg-slate-400" />
                    </span>
                    {answeredAll ? "面試官正在評分中" : "面試官思考中"}
                  </div>
                </div>
              )}
            </div>

            {evaluation && (
              <div className="mt-6 space-y-6">
                {/* 總評 */}
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
                  <div className="absolute -top-20 -right-20 size-64 rounded-full bg-sky-200/50 blur-3xl" />
                  <div className="relative flex flex-col items-center gap-8 sm:flex-row sm:items-start">
                    <ScoreRing score={evaluation.score} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-600">面試結果</p>
                      <h2 className="mt-1 text-2xl font-bold">整體評語</h2>
                      <p className="mt-3 whitespace-pre-wrap leading-relaxed text-slate-700">
                        {evaluation.summary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 優點 / 改進 */}
                <div className="grid gap-4 md:grid-cols-2">
                  {evaluation.strengths.length > 0 && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
                      <h3 className="font-semibold text-emerald-700">優點</h3>
                      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                        {evaluation.strengths.map((s, i) => (
                          <li key={i} className="flex gap-2.5">
                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-400" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {evaluation.improvements.length > 0 && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-6">
                      <h3 className="font-semibold text-amber-700">改進建議</h3>
                      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                        {evaluation.improvements.map((s, i) => (
                          <li key={i} className="flex gap-2.5">
                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-400" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* 逐題解析 */}
                {evaluation.questions.length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold">逐題解析與參考解答</h3>
                    <div className="mt-4 flex flex-col gap-3">
                      {evaluation.questions.map((q, i) => (
                        <details
                          key={i}
                          open={i === 0}
                          className="group rounded-2xl border border-slate-200 bg-white open:bg-white"
                        >
                          <summary className="flex cursor-pointer list-none items-start gap-4 p-5">
                            <span className="text-gradient font-mono text-sm font-bold">
                              Q{i + 1}
                            </span>
                            <span className="flex-1 font-medium leading-relaxed text-slate-800">
                              {q.question}
                            </span>
                            <span className="text-slate-500 transition group-open:rotate-180">
                              ⌄
                            </span>
                          </summary>
                          <div className="space-y-4 border-t border-slate-200/80 p-5 text-sm leading-relaxed">
                            <div>
                              <div className="mb-1.5 text-xs font-semibold tracking-wide text-slate-500">
                                你的回答
                              </div>
                              <p className="whitespace-pre-wrap text-slate-700">
                                {q.answer || "（未作答）"}
                              </p>
                            </div>
                            {q.feedback && (
                              <div>
                                <div className="mb-1.5 text-xs font-semibold tracking-wide text-amber-700">
                                  點評
                                </div>
                                <p className="whitespace-pre-wrap text-slate-700">{q.feedback}</p>
                              </div>
                            )}
                            {q.modelAnswer && (
                              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                                <div className="mb-1.5 text-xs font-semibold tracking-wide text-emerald-700">
                                  參考解答
                                </div>
                                <p className="whitespace-pre-wrap text-slate-800">
                                  {q.modelAnswer}
                                </p>
                              </div>
                            )}
                          </div>
                        </details>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-center pt-4">
                  <button onClick={reset} className={`${primaryBtn} px-7 py-3.5`}>
                    再練一場
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
                {needsKey && (
                  <Link href="/settings" className="ml-2 font-medium underline underline-offset-2">
                    前往設定
                  </Link>
                )}
              </p>
            )}

            {!evaluation && messages.length > 0 && (
              <div className="sticky bottom-0 mt-auto bg-gradient-to-t from-white via-white to-white/0 pt-8 pb-4">
                <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-white/90 p-2 backdrop-blur focus-within:border-blue-300">
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submitAnswer();
                    }}
                    rows={3}
                    disabled={loading}
                    placeholder="輸入你的回答（⌘/Ctrl + Enter 送出）"
                    className="flex-1 resize-none bg-transparent p-2 text-slate-900 outline-none placeholder:text-slate-400 disabled:opacity-50"
                  />
                  <button
                    onClick={submitAnswer}
                    disabled={!answer.trim() || loading}
                    className={`${primaryBtn} px-5 py-2.5 text-sm`}
                  >
                    送出
                  </button>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </section>
        )}
      </div>
    </main>
  );
}
