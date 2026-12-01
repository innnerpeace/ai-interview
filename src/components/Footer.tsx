import Link from "next/link";
import Logo from "./Logo";

const COLUMNS = [
  {
    title: "產品",
    links: [
      { href: "/interview", label: "開始模擬面試" },
      { href: "/#features", label: "功能介紹" },
      { href: "/#how", label: "使用流程" },
    ],
  },
  {
    title: "資源",
    links: [
      { href: "/#faq", label: "常見問題" },
      { href: "/#how", label: "STAR 回答法" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            貼上職缺描述，和 AI 面試官來一場真實的模擬面試。每一題都有點評與參考解答，讓你在正式上場前先練過一次。
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-medium text-slate-800">{col.title}</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="transition hover:text-blue-600">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row">
          <span>© 2026 MockMate. All rights reserved.</span>
          <span>由 OpenAI 模型驅動 · 面試紀錄不會被儲存</span>
        </div>
      </div>
    </footer>
  );
}
