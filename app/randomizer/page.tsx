"use client";
import { useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";

interface DeviceResult {
  _id: string;
  tabId: string;
  ownerName: string;
  ownerEmail: string;
  ownerClass: string;
  ownerPhone?: string;
  imei?: string;
  inspectionCount: number;
}

function InspectionBadge({ count }: { count: number }) {
  const color =
    count === 0
      ? { bg: "oklch(92% 0.12 25)", text: "oklch(40% 0.18 25)" }
      : count < 3
      ? { bg: "oklch(94% 0.08 85)", text: "oklch(46% 0.14 85)" }
      : { bg: "oklch(92% 0.08 148)", text: "oklch(38% 0.14 148)" };

  return (
    <span
      className="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0"
      style={{ background: color.bg, color: color.text }}
    >
      {count === 0 ? "Jamais inspecté" : `${count} inspection${count > 1 ? "s" : ""}`}
    </span>
  );
}

export default function RandomizerPage() {
  const [count, setCount] = useState(5);
  const [results, setResults] = useState<DeviceResult[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  async function generate() {
    if (count < 1) {
      toast.error("Entrez au moins 1 appareil");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/randomizer?count=${count}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data.devices ?? []);
      setTotal(data.total ?? 0);
      setGenerated(true);
    } catch {
      toast.error("Erreur lors du tirage");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--surface)" }}>
      <Toaster position="top-center" />

      {/* Header */}
      <header className="px-6 pt-10 pb-6 lg:pt-12 lg:pb-8" style={{ background: "var(--navy)" }}>
        <div className="max-w-5xl mx-auto">
          <Link href="/" className="flex items-center gap-2 mb-4 opacity-70 hover:opacity-100 transition-opacity">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm text-white">Accueil</span>
          </Link>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Tirage aléatoire
          </h1>
          <p className="text-sm mt-1" style={{ color: "oklch(80% 0.04 252)" }}>
            Sélection pondérée — les appareils peu inspectés sont prioritaires
          </p>
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-6 max-w-5xl mx-auto space-y-5">
        {/* Input card */}
        <div
          className="rounded-2xl p-5 shadow-sm"
          style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}
        >
          <p className="text-sm font-bold mb-3" style={{ color: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}>
            Combien d&apos;appareils à inspecter ?
          </p>
          <div className="flex gap-3 items-center">
            <input
              type="number"
              min={1}
              max={200}
              value={count}
              onChange={(e) => setCount(Math.max(1, parseInt(e.target.value) || 1))}
              onKeyDown={(e) => e.key === "Enter" && generate()}
              className="w-28 rounded-xl border px-4 py-3 text-lg font-bold text-center outline-none focus:ring-2 transition-all"
              style={{
                borderColor: "var(--border)",
                color: "var(--navy)",
                background: "var(--surface)",
                fontFamily: "var(--font-space-grotesk)",
              }}
            />
            <button
              onClick={generate}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white tap-target disabled:opacity-60 transition-all"
              style={{ background: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
            >
              {loading ? (
                <div className="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: "#fff", borderTopColor: "transparent" }} />
              ) : (
                <>
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Tirer au sort
                </>
              )}
            </button>
          </div>
          <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
            L&apos;algorithme favorise les tablettes jamais ou rarement inspectées,
            tout en garantissant que toutes les tablettes peuvent être sélectionnées.
          </p>
        </div>

        {/* Results */}
        {generated && !loading && (
          <>
            <div className="flex items-center justify-between px-1">
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)", fontFamily: "var(--font-space-grotesk)" }}>
                {results.length} appareil{results.length > 1 ? "s" : ""} sélectionné{results.length > 1 ? "s" : ""}
                {total > 0 && ` sur ${total}`}
              </p>
              <button
                onClick={generate}
                className="text-xs font-semibold tap-target px-3 py-1 rounded-lg transition-colors"
                style={{ color: "var(--navy)", background: "oklch(93% 0.04 252)" }}
              >
                ↺ Nouveau tirage
              </button>
            </div>

            {results.length === 0 ? (
              <div className="rounded-2xl p-8 text-center" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  Aucun appareil enrôlé disponible.
                </p>
              </div>
            ) : (
              <div className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
                {results.map((d, i) => (
                  <Link
                    key={d._id}
                    href={`/inspect/${d.tabId}`}
                    className="flex items-center gap-3 rounded-2xl px-4 py-3.5 shadow-sm transition-all active:scale-[0.98] hover:shadow-md hover:-translate-y-0.5"
                    style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}
                  >
                    {/* Rank number */}
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
                      style={{ background: "var(--navy)", color: "#fff", fontFamily: "var(--font-space-grotesk)" }}
                    >
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-mono font-bold text-sm" style={{ color: "var(--navy)" }}>{d.tabId}</p>
                        <InspectionBadge count={d.inspectionCount} />
                      </div>
                      {d.ownerName && (
                        <p className="text-sm truncate" style={{ color: "var(--text-primary)" }}>{d.ownerName}</p>
                      )}
                      <div className="flex flex-wrap gap-x-2 text-xs" style={{ color: "var(--text-muted)" }}>
                        {d.ownerClass && <span>{d.ownerClass}</span>}
                        {d.ownerPhone && <span>📞 {d.ownerPhone}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="var(--navy)" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="var(--text-muted)" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}

        {/* How it works */}
        {!generated && (
          <div className="rounded-2xl p-5" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
            <p className="text-sm font-bold mb-3" style={{ color: "var(--text-primary)" }}>Comment fonctionne le tirage ?</p>
            <div className="space-y-3">
              {[
                {
                  icon: (
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="oklch(40% 0.18 25)" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  ),
                  bg: "oklch(97% 0.06 25)",
                  text: "Les tablettes jamais inspectées ont le plus de chance d'être sélectionnées",
                },
                {
                  icon: (
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="oklch(38% 0.14 148)" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ),
                  bg: "oklch(96% 0.06 148)",
                  text: "Toutes les tablettes peuvent être tirées, même les très inspectées",
                },
                {
                  icon: (
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="var(--navy)" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  ),
                  bg: "oklch(93% 0.04 252)",
                  text: "Relancez le tirage autant de fois que nécessaire",
                },
              ].map(({ icon, bg, text }) => (
                <div key={text} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: bg }}>
                    {icon}
                  </div>
                  <p className="text-sm pt-1" style={{ color: "var(--text-muted)" }}>{text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

    </div>
  );
}
