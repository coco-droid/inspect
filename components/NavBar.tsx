"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  {
    href: "/",
    label: "Accueil",
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    href: "/search",
    label: "Recherche",
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="11" cy="11" r="8" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
      </svg>
    ),
  },
  {
    href: "/inspect",
    label: "Inspecter",
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: "/randomizer",
    label: "Tirage",
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
  },
  {
    href: "/devices",
    label: "Appareils",
    icon: (
      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
  },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav
      className="no-print fixed bottom-0 left-0 right-0 z-50 border-t
                 lg:top-0 lg:bottom-auto lg:right-auto lg:h-screen lg:w-64
                 lg:border-t-0 lg:border-r lg:flex lg:flex-col"
      style={{
        background: "var(--surface-card)",
        borderColor: "var(--border)",
      }}
    >
      {/* Desktop brand — hidden on mobile */}
      <div
        className="hidden lg:flex items-center gap-3 px-5 py-5 border-b shrink-0"
        style={{ borderColor: "var(--border)" }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        <span
          className="font-bold text-sm tracking-wide"
          style={{ color: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
        >
          TabInspect
        </span>
      </div>

      {/* Nav items */}
      <div
        className="flex items-stretch justify-around max-w-2xl mx-auto
                   lg:flex-col lg:max-w-none lg:mx-0 lg:p-3 lg:gap-1
                   lg:justify-start lg:items-stretch lg:flex-1 lg:overflow-y-auto"
      >
        {nav.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              data-active={active}
              className="nav-item flex flex-1 flex-col items-center justify-center gap-1 py-3 text-xs font-medium transition-colors tap-target
                         lg:flex-none lg:flex-row lg:gap-3 lg:px-4 lg:py-3 lg:rounded-xl lg:text-sm lg:justify-start lg:w-full"
              style={{
                color: active ? "var(--navy)" : "var(--text-muted)",
                fontFamily: "var(--font-dm-sans)",
              }}
            >
              <span
                className="flex items-center justify-center w-8 h-8 rounded-xl transition-all"
                style={{
                  background: active ? "oklch(22% 0.08 252 / 0.1)" : "transparent",
                  color: active ? "var(--navy)" : "var(--text-muted)",
                }}
              >
                {icon}
              </span>
              {label}
            </Link>
          );
        })}
      </div>

      {/* iOS safe area — not needed on desktop */}
      <div className="h-[env(safe-area-inset-bottom)] lg:hidden" />
    </nav>
  );
}
