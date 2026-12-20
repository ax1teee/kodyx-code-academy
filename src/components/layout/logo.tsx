/** Kodyx mark; public/favicon.svg mirrors it. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <defs>
          <linearGradient id="kodyx-mark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--brand)" />
            <stop offset="0.55" stopColor="var(--brand-2)" />
            <stop offset="1" stopColor="var(--brand-3)" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill="var(--foreground)" fillOpacity="0.06" />
        <path
          d="M10 8v16M21.5 8.5 12.5 16l9 7.5"
          fill="none"
          stroke="url(#kodyx-mark)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[15px] font-semibold tracking-tight">Kodyx</span>
    </span>
  );
}
