"use client";
import { useState, useCallback } from "react";
import Link from "next/link";

interface DeviceResult {
  _id: string;
  tabId: string;
  isEnrolled: boolean;
  ownerName: string;
  ownerEmail: string;
  ownerClass: string;
  ownerPhone?: string;
  imei?: string;
}

function highlight(text: string, query: string) {
  if (!query.trim() || !text) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ background: "var(--amber)", color: "var(--navy)", borderRadius: "2px", padding: "0 1px" }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DeviceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`/api/devices/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.devices ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);
    if (!val.trim()) {
      setResults([]);
      setSearched(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") doSearch(query);
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--surface)" }}>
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
            Recherche
          </h1>
          <p className="text-sm mt-1" style={{ color: "oklch(80% 0.04 252)" }}>
            Par nom, email ou IMEI
          </p>
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-6 max-w-5xl mx-auto space-y-5">
        {/* Search box */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              width="18" height="18" fill="none" viewBox="0 0 24 24"
              stroke="var(--text-muted)" strokeWidth={2}
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="Nom, email ou IMEI…"
              autoFocus
              className="w-full rounded-xl border pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 transition-all"
              style={{
                borderColor: "var(--border)",
                color: "var(--text-primary)",
                background: "var(--surface-card)",
              }}
            />
          </div>
          <button
            onClick={() => doSearch(query)}
            disabled={loading}
            className="rounded-xl px-4 py-3 font-semibold text-white text-sm tap-target disabled:opacity-60"
            style={{ background: "var(--navy)" }}
          >
            {loading ? "…" : "Chercher"}
          </button>
        </div>

        {/* Results */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 rounded-full border-4 border-t-transparent animate-spin"
              style={{ borderColor: "var(--navy)", borderTopColor: "transparent" }} />
          </div>
        )}

        {!loading && searched && results.length === 0 && (
          <div className="rounded-2xl p-8 text-center" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
            <svg className="mx-auto mb-3" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="var(--text-muted)" strokeWidth={1.5}>
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
            </svg>
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Aucun résultat</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
              Essayez un autre nom, email ou numéro IMEI
            </p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-3 px-1" style={{ color: "var(--text-muted)", fontFamily: "var(--font-space-grotesk)" }}>
              {results.length} résultat{results.length > 1 ? "s" : ""}
            </p>
            <div className="space-y-2">
              {results.map((d) => (
                <Link
                  key={d._id}
                  href={`/devices/${d.tabId}`}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3.5 shadow-sm transition-all active:scale-[0.98] hover:shadow-md hover:-translate-y-0.5"
                  style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: d.isEnrolled ? "oklch(22% 0.08 252 / 0.08)" : "oklch(93% 0.02 252)" }}
                  >
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="var(--navy)" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono font-bold text-sm" style={{ color: "var(--navy)" }}>{d.tabId}</p>
                    {d.ownerName && (
                      <p className="text-sm truncate" style={{ color: "var(--text-primary)" }}>
                        {highlight(d.ownerName, query)}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-x-2 text-xs" style={{ color: "var(--text-muted)" }}>
                      {d.ownerEmail && <span>{highlight(d.ownerEmail, query)}</span>}
                      {d.ownerClass && <span>{d.ownerClass}</span>}
                      {d.ownerPhone && <span>📞 {d.ownerPhone}</span>}
                      {d.imei && <span className="font-mono">IMEI: {highlight(d.imei, query)}</span>}
                    </div>
                  </div>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="var(--text-muted)" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        )}

        {!searched && (
          <div className="rounded-2xl p-6" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
            <p className="text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Comment chercher ?</p>
            <ul className="space-y-1.5">
              {[
                { icon: "👤", text: "Nom de l'étudiant (ex: Dupont)" },
                { icon: "✉️", text: "Email (ex: jean.dupont@…)" },
                { icon: "📱", text: "Numéro IMEI de la tablette" },
              ].map(({ icon, text }) => (
                <li key={text} className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
                  <span>{icon}</span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>

    </div>
  );
}
