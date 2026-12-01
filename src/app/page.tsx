import Link from "next/link";

const FEATURES = [
  {
    title: "依職缺量身出題",
    desc: "貼上任何職缺描述，AI 會讀懂所需技能與職責，出最貼近實際面試的題目。",
    icon: "M9 12h6M9 16h6M9 8h2M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z",
  },
  {
    title: "會追問的面試官",
    desc: "不是死板的題庫。面試官會根據你的回答深入追問，就像真人面試一樣。",
    icon: "M7 8h10M7 12h6m-9 8 3-3h11a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12z",
  },
  {
    title: "自訂題數",
    desc: "通勤五分鐘練 1 題，週末完整模擬 10 題，節奏由你決定。",
    icon: "M4 6h16M4 12h10M4 18h6",
  },
  {
    title: "0–100 量化評分",
    desc: "面試結束立即給出總分、整體評語、優點與待加強項目。",
    icon: "M4 20V10m6 10V4m6 16v-7m4 7H2",
  },
  {
    title: "逐題參考解答",
    desc: "每一題都附上點評，以及用 STAR 結構示範的參考回答，知道怎麼答得更好。",
    icon: "M5 13l4 4L19 7",
  },
  {
    title: "免註冊、不留紀錄",
    desc: "打開就能用，不需要帳號。對話只存在你的瀏覽器，關掉就消失。",
    icon: "M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6z",
  },
];

const STEPS = [
  {
    n: "01",
    title: "貼上職缺描述",
    desc: "從求職網站複製 JD，並選擇這次想練習幾題。",
  },
  {
    n: "02",
    title: "與 AI 面試官對答",
    desc: "一題一題作答，面試官會依你的回答追問或換新主題。",
  },
  {
    n: "03",
    title: "拿到評分與解答",
    desc: "查看總分、優缺點，以及每一題的點評與參考解答。",
  },
];

const FAQ = [
  {
    q: "需要註冊或付費嗎？",
    a: "不需要註冊，MockMate 本身也不收費。我們採用 BYOK（自備金鑰）模式：在「設定」輸入你自己的 OpenAI API Key，模型使用費用會直接計入你的 OpenAI 帳戶。",
  },
  {
    q: "我的 OpenAI API Key 安全嗎？",
    a: "金鑰只存在你瀏覽器的 localStorage。面試時會隨請求送到我們的伺服器，僅用來轉呼叫 OpenAI，伺服器不會儲存或記錄。使用公用電腦時，記得到設定頁移除金鑰。",
  },
  {
    q: "我的回答會被儲存嗎？",
    a: "不會。對話只存在你的瀏覽器頁面中，伺服器不會保存任何紀錄，重新整理即清除。回答內容會傳送給 OpenAI 以產生題目與評分。",
  },
  {
    q: "支援哪些職缺？",
    a: "任何職缺都可以：工程、設計、行銷、業務、營運……只要貼上職缺描述，AI 就會針對該職位出題。",
  },
  {
    q: "參考解答是怎麼產生的？",
    a: "AI 會根據職缺需求與你的回答，用 STAR（情境、任務、行動、結果）結構示範一個更完整的回答，供你參考與調整成自己的版本。",
  },
];

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden
    >
      <path d={d} />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="size-4" aria-hidden>
      <path
        fillRule="evenodd"
        d="M3 10a.75.75 0 0 1 .75-.75h10.64l-3.22-3.22a.75.75 0 1 1 1.06-1.06l4.5 4.5a.75.75 0 0 1 0 1.06l-4.5 4.5a.75.75 0 1 1-1.06-1.06l3.22-3.22H3.75A.75.75 0 0 1 3 10z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/** Hero 右側的產品畫面示意 */
function ProductPreview() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-sky-300/40 via-blue-200/30 to-violet-300/30 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-2xl shadow-slate-900/10 backdrop-blur">
        <div className="flex items-center gap-2 border-b border-slate-200/80 px-4 py-3">
          <span className="size-2.5 rounded-full bg-slate-300" />
          <span className="size-2.5 rounded-full bg-slate-300" />
          <span className="size-2.5 rounded-full bg-slate-300" />
          <span className="ml-3 text-xs text-slate-500">前端工程師 · 模擬面試</span>
        </div>
        <div className="space-y-4 p-5 text-sm">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>第 2 / 3 題</span>
            <div className="h-1 flex-1 rounded-full bg-slate-200">
              <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-blue-600 to-sky-500" />
            </div>
          </div>
          <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-slate-200/80 bg-slate-100 px-4 py-3 text-slate-800">
            你提到用 code splitting 優化首頁。能具體說說你怎麼決定拆分的邊界，以及成效如何量測嗎？
          </div>
          <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-gradient-to-br from-blue-600 to-sky-500 px-4 py-3 font-medium text-white">
            我先用 bundle analyzer 找出最大的模組，再依路由拆分，LCP 從 3.1 秒降到 1.8 秒……
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="flex gap-1">
              <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-slate-400" />
            </span>
            面試官思考中
          </div>
        </div>
      </div>

      {/* 浮動評分卡 */}
      <div className="animate-float absolute -bottom-8 -left-6 hidden w-52 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-xl shadow-slate-900/10 backdrop-blur sm:block">
        <div className="text-xs text-slate-500">面試評分</div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-gradient text-4xl font-bold">86</span>
          <span className="text-sm text-slate-500">/ 100</span>
        </div>
        <div className="mt-3 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 text-emerald-700">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            回答有具體數據
          </div>
          <div className="flex items-center gap-2 text-blue-600">
            <span className="size-1.5 rounded-full bg-amber-400" />
            可補充團隊協作
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <main className="overflow-x-clip">
      {/* ===== Hero ===== */}
      <section className="relative">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="absolute top-[-10rem] left-1/2 size-[40rem] -translate-x-1/2 rounded-full bg-sky-200/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 pt-20 pb-28 lg:grid-cols-[1.1fr_1fr] lg:pt-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              <span className="size-1.5 rounded-full bg-blue-500" />
              AI 面試官 · 依職缺即時出題
            </span>
            <h1 className="mt-6 text-5xl leading-[1.1] font-bold tracking-tight sm:text-6xl">
              下一場面試，
              <br />
              <span className="text-gradient">先在這裡練過一次。</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
              貼上職缺描述，MockMate 的 AI 面試官會針對職位出題、追問你的回答，最後給你評分、逐題點評與參考解答。
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/interview"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:shadow-blue-500/35"
              >
                立即開始模擬面試
                <span className="transition group-hover:translate-x-0.5">
                  <ArrowRight />
                </span>
              </Link>
              <Link
                href="#how"
                className="rounded-full border border-slate-200 px-6 py-3.5 font-medium text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
              >
                看看怎麼運作
              </Link>
            </div>
            <p className="mt-6 text-sm text-slate-500">免註冊 · 自備 OpenAI 金鑰 · 支援任何職缺</p>
          </div>

          <ProductPreview />
        </div>
      </section>

      {/* ===== 數字條 ===== */}
      <section className="border-y border-slate-200/80 bg-slate-50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-slate-200 px-5 md:grid-cols-4 md:divide-x">
          {[
            ["1–10", "題數自由設定"],
            ["0–100", "量化面試評分"],
            ["STAR", "結構化參考解答"],
            ["0", "需要註冊的步驟"],
          ].map(([v, l]) => (
            <div key={l} className="px-6 py-8 text-center">
              <div className="text-3xl font-bold tracking-tight text-slate-900">{v}</div>
              <div className="mt-1 text-sm text-slate-500">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== 功能 ===== */}
      <section id="features" className="scroll-mt-20 py-28">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-600">功能</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight">
              不只是題庫，是一位真的會聽你說話的面試官
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              從出題、追問到評分，每一步都根據你的職缺和你的回答即時生成。
            </p>
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="group bg-white p-8 transition hover:bg-slate-50"
              >
                <div className="grid size-10 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600 transition group-hover:border-blue-300">
                  <Icon d={f.icon} />
                </div>
                <h3 className="mt-6 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 使用流程 ===== */}
      <section id="how" className="scroll-mt-20 border-t border-slate-200/80 bg-slate-50 py-28">
        <div className="mx-auto max-w-6xl px-5">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-600">使用流程</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight">三個步驟，十分鐘完成一場面試</h2>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div
                key={s.n}
                className="relative rounded-2xl border border-slate-200 bg-white p-8"
              >
                <span className="text-gradient font-mono text-sm font-semibold">{s.n}</span>
                <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{s.desc}</p>
                {i < STEPS.length - 1 && (
                  <div className="absolute top-1/2 -right-6 hidden h-px w-6 bg-gradient-to-r from-slate-300 to-transparent md:block" />
                )}
              </div>
            ))}
          </div>

          {/* STAR 說明 */}
          <div className="mt-16 grid gap-8 rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-50 to-white p-8 md:grid-cols-[1fr_2fr] md:p-12">
            <div>
              <h3 className="text-2xl font-bold">參考解答採用 STAR 結構</h3>
              <p className="mt-3 text-slate-600">
                面試官最想聽到的回答方式。每一題的參考解答都會依這個架構示範。
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                ["S", "Situation", "情境"],
                ["T", "Task", "任務"],
                ["A", "Action", "行動"],
                ["R", "Result", "結果"],
              ].map(([k, en, zh]) => (
                <div key={k} className="rounded-xl border border-slate-200/80 bg-white p-4">
                  <div className="text-gradient text-3xl font-bold">{k}</div>
                  <div className="mt-2 text-sm font-medium">{zh}</div>
                  <div className="text-xs text-slate-500">{en}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section id="faq" className="scroll-mt-20 py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <p className="text-sm font-medium text-blue-600">常見問題</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight">還有疑問嗎？</h2>
            <p className="mt-4 text-slate-600">直接開始一場模擬面試，是最快了解它的方式。</p>
          </div>
          <div className="divide-y divide-slate-200 border-y border-slate-200/80">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
                  {f.q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-600 transition group-open:rotate-45 group-open:text-blue-600">
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="px-5 pb-28">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-sky-50 px-8 py-20 text-center">
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <div className="absolute -top-24 left-1/2 size-96 -translate-x-1/2 rounded-full bg-sky-200/60 blur-3xl" />
          <div className="relative">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
              準備好面對<span className="text-gradient">下一個 offer</span>了嗎？
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
              貼上職缺描述，現在就開始你的第一場模擬面試。
            </p>
            <Link
              href="/interview"
              className="group mt-10 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 px-7 py-4 font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:shadow-blue-500/35"
            >
              開始模擬面試
              <span className="transition group-hover:translate-x-0.5">
                <ArrowRight />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
