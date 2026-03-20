import Link from "next/link";
import NavBar from "@/components/NavBar";

const actions = [
  {
    href: "/inspect",
    title: "Inspecter",
    desc: "Scanner un QR code et saisir une inspection",
    color: "var(--navy)",
    textColor: "#fff",
    icon: (
      <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: "/enroll",
    title: "Enrôler un appareil",
    desc: "Scanner le QR code et enregistrer les infos du possesseur",
    color: "var(--amber)",
    textColor: "var(--navy)",
    icon: (
      <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
      </svg>
    ),
  },
  {
    href: "/devices",
    title: "Appareils",
    desc: "Consulter la liste des tablettes et leur historique",
    color: "oklch(94% 0.04 252)",
    textColor: "var(--navy)",
    icon: (
      <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    href: "/admin",
    title: "Administration",
    desc: "Générer des IDs et produire les feuilles QR A4",
    color: "oklch(94% 0.04 252)",
    textColor: "var(--navy)",
    icon: (
      <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen" style={{ background: "var(--surface)" }}>
      <header className="px-6 pt-12 pb-8" style={{ background: "var(--navy)" }}>
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <span className="text-sm font-semibold tracking-widest uppercase" style={{ color: "var(--amber)", fontFamily: "var(--font-space-grotesk)" }}>
              TabInspect
            </span>
          </div>
          <h1
            className="text-3xl font-bold leading-tight"
            style={{ color: "#fff", fontFamily: "var(--font-space-grotesk)" }}
          >
            Gestion &amp; Inspection<br />de Tablettes
          </h1>
          <p className="mt-2 text-sm" style={{ color: "oklch(80% 0.04 252)" }}>
            Inventaire · Enrôlement · Contrôle qualité
          </p>
        </div>
      </header>

      <main className="flex-1 px-4 pt-6 pb-28 max-w-2xl mx-auto w-full">
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-4 px-2"
          style={{ color: "var(--text-muted)", fontFamily: "var(--font-space-grotesk)" }}
        >
          Actions rapides
        </p>
        <div className="grid grid-cols-1 gap-3">
          {actions.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="flex items-center gap-4 rounded-2xl px-5 py-4 shadow-sm transition-all active:scale-[0.98]"
              style={{ background: a.color, color: a.textColor }}
            >
              <span className="shrink-0 opacity-90">{a.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-base leading-snug" style={{ fontFamily: "var(--font-space-grotesk)" }}>
                  {a.title}
                </p>
                <p className="text-sm mt-0.5 opacity-75 leading-snug">{a.desc}</p>
              </div>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} className="shrink-0 opacity-60">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ))}
        </div>
      </main>

      <NavBar />
    </div>
  );
}
