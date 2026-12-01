import Link from "next/link";
import Logo from "./Logo";

const NAV = [
  { href: "/#features", label: "功能" },
  { href: "/#how", label: "使用流程" },
  { href: "/#faq", label: "常見問題" },
  { href: "/settings", label: "設定" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-slate-600 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="transition hover:text-slate-900">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/settings"
            aria-label="設定"
            className="grid size-9 place-items-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 md:hidden"
          >
            {/* 鑰匙圖示 */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="size-5"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.03 5.91c-.47-.08-.96.02-1.3.36L11 17H9v2H7v2H3v-2.81c0-.4.16-.78.44-1.06l5.14-5.14c.34-.34.44-.83.36-1.3A6 6 0 1 1 21.75 8.25"
              />
            </svg>
          </Link>
          <Link
            href="/interview"
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-600"
          >
            開始模擬面試
          </Link>
        </div>
      </div>
    </header>
  );
}
