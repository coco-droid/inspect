"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import toast, { Toaster } from "react-hot-toast";

interface Device {
  _id: string;
  tabId: string;
  isEnrolled: boolean;
  createdAt: string;
}

const SESSION_KEY = "tabinspect_admin_auth";

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState<Device[]>([]);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === "1") setAuthenticated(true);
  }, []);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      sessionStorage.setItem(SESSION_KEY, "1");
      setAuthenticated(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur d'authentification");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setGenerated(data.devices);
      toast.success(`${data.devices.length} IDs générés avec succès`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur lors de la génération");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen pb-28" style={{ background: "var(--surface)" }}>
      <Toaster position="top-center" />

      {/* Password lock screen */}
      {!authenticated && (
        <div className="min-h-screen flex items-center justify-center px-6">
          <div className="w-full max-w-sm rounded-2xl p-8 shadow-lg" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
            <div className="flex justify-center mb-6">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "var(--navy)" }}>
                <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>
            <h1 className="text-xl font-bold text-center mb-1" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
              Administration
            </h1>
            <p className="text-sm text-center mb-6" style={{ color: "var(--text-muted)" }}>
              Accès réservé aux administrateurs
            </p>
            <form onSubmit={handleAuth} className="space-y-4">
              <input
                type="password"
                placeholder="Mot de passe admin"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                required
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 transition-all"
                style={{ borderColor: "var(--border)", color: "var(--text-primary)", background: "var(--surface)" }}
              />
              <button
                type="submit"
                disabled={authLoading || !password}
                className="w-full rounded-xl py-3 font-semibold text-white text-sm transition-all active:scale-[0.98] disabled:opacity-60"
                style={{ background: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
              >
                {authLoading ? "Vérification…" : "Accéder"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Admin content */}
      {authenticated && (<>
      {/* Header */}
      <header className="px-6 pt-10 pb-6" style={{ background: "var(--navy)" }}>
        <div className="max-w-2xl mx-auto">
          <Link href="/" className="flex items-center gap-2 mb-4 opacity-70 hover:opacity-100 transition-opacity">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm text-white">Accueil</span>
          </Link>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Administration
          </h1>
          <p className="text-sm mt-1" style={{ color: "oklch(80% 0.04 252)" }}>
            Génération d&apos;IDs et feuilles QR
          </p>
        </div>
      </header>

      <main className="px-4 pt-6 max-w-2xl mx-auto space-y-6">
        {/* Generate IDs */}
        <section className="rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <h2 className="text-lg font-bold mb-1" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
            Générer des IDs
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
            Les IDs générés sont au format <code className="font-mono text-xs px-1.5 py-0.5 rounded" style={{ background: "oklch(93% 0.03 252)", color: "var(--navy)" }}>TAB-XXXXXX</code>
          </p>

          <div className="flex items-center gap-3 mb-4">
            <label className="text-sm font-medium shrink-0" style={{ color: "var(--text-primary)" }}>
              Nombre à générer
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value))))}
              className="w-24 rounded-xl border px-3 py-2 text-sm font-mono text-center outline-none focus:ring-2 transition-all"
              style={{
                borderColor: "var(--border)",
                color: "var(--text-primary)",
                background: "var(--surface)",
              }}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full rounded-xl py-3 font-semibold text-white transition-all active:scale-[0.98] disabled:opacity-60 tap-target"
            style={{ background: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
          >
            {loading ? "Génération en cours…" : `Générer ${count} ID${count > 1 ? "s" : ""}`}
          </button>
        </section>

        {/* Generated IDs list */}
        {generated.length > 0 && (
          <section className="rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
                IDs générés ({generated.length})
              </h2>
              <Link
                href={`/qr-sheets?ids=${generated.map((d) => d.tabId).join(",")}`}
                className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition-all active:scale-[0.97]"
                style={{ background: "var(--amber)", color: "var(--navy)" }}
              >
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Imprimer QR
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {generated.map((d) => (
                <div
                  key={d._id}
                  className="rounded-xl px-3 py-2 font-mono text-sm font-semibold text-center"
                  style={{ background: "oklch(93% 0.04 252)", color: "var(--navy)" }}
                >
                  {d.tabId}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Quick link to all QR sheets */}
        <section className="rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <h2 className="text-lg font-bold mb-1" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
            Feuilles QR A4
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
            Générer et imprimer les feuilles de stickers QR à coller sur les tablettes (10 ou 15 par feuille A4).
          </p>
          <Link
            href="/qr-sheets"
            className="flex items-center justify-center gap-2 w-full rounded-xl py-3 font-semibold transition-all active:scale-[0.98]"
            style={{ background: "oklch(93% 0.04 252)", color: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
          >
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Ouvrir les feuilles QR
          </Link>
        </section>
      </main>

      <NavBar />
      </>)}
    </div>
  );
}
