import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-400 text-white shadow-lg shadow-blue-500/20 transition group-hover:rotate-6">
        {/* 對話框圖示 */}
        <svg viewBox="0 0 24 24" fill="none" className="size-4.5" aria-hidden>
          <path
            d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h-1A.5.5 0 0 1 4 15.5z"
            fill="currentColor"
          />
          <circle cx="9" cy="10" r="1.2" className="fill-sky-200" />
          <circle cx="12" cy="10" r="1.2" className="fill-sky-200" />
          <circle cx="15" cy="10" r="1.2" className="fill-sky-200" />
        </svg>
      </span>
      <span className="text-[15px] font-semibold tracking-tight">
        Mock<span className="text-gradient">Mate</span>
      </span>
    </Link>
  );
}
