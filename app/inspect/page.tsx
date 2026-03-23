"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import dynamic from "next/dynamic";

const QrScanner = dynamic(() => import("@/components/QrScanner"), { ssr: false });

export default function InspectPage() {
  const router = useRouter();
  const [scanned, setScanned] = useState(false);
  const [manualId, setManualId] = useState("");
  const [checking, setChecking] = useState(false);

  async function goToInspection(tabId: string) {
    const trimmed = tabId.trim().toUpperCase();
    if (!/^TAB-[A-Z0-9]{6}$/.test(trimmed)) {
      toast.error("Format d'ID invalide (ex: TAB-ABC123)");
      return;
    }
    setChecking(true);
    try {
      const res = await fetch(`/api/devices/${trimmed}`);
      if (res.status === 404) {
        toast.error("Appareil non trouvé dans la base");
        setScanned(false);
        return;
      }
      if (!res.ok) throw new Error();
      router.push(`/inspect/${trimmed}`);
    } catch {
      toast.error("Erreur réseau");
      setScanned(false);
    } finally {
      setChecking(false);
    }
  }

  function handleScan(value: string) {
    if (scanned || checking) return;
    setScanned(true);
    goToInspection(value);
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
            Démarrer une inspection
          </h1>
          <p className="text-sm mt-1" style={{ color: "oklch(80% 0.04 252)" }}>
            Scannez le QR code collé sur la tablette
          </p>
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-6 max-w-5xl mx-auto space-y-5 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
        <section className="rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <h2 className="text-base font-bold mb-4" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
            Scanner le QR code
          </h2>
          {checking ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="w-10 h-10 rounded-full border-4 border-t-transparent animate-spin" style={{ borderColor: "var(--navy)", borderTopColor: "transparent" }} />
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Vérification de l&apos;appareil…</p>
            </div>
          ) : (
            <QrScanner onScan={handleScan} />
          )}
        </section>

        <section className="rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <h2 className="text-sm font-bold mb-3" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--text-muted)" }}>
            Ou saisir l&apos;ID manuellement
          </h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualId}
              onChange={(e) => setManualId(e.target.value.toUpperCase())}
              placeholder="TAB-ABC123"
              className="flex-1 rounded-xl border px-4 py-3 font-mono text-sm outline-none focus:ring-2 transition-all"
              style={{ borderColor: "var(--border)", color: "var(--text-primary)", background: "var(--surface)" }}
              onKeyDown={(e) => e.key === "Enter" && goToInspection(manualId)}
            />
            <button
              onClick={() => goToInspection(manualId)}
              disabled={checking}
              className="rounded-xl px-4 py-3 font-semibold text-white tap-target disabled:opacity-60"
              style={{ background: "var(--navy)" }}
            >
              OK
            </button>
          </div>
        </section>
      </main>

    </div>
  );
}
