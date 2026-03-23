"use client";
import { useState } from "react";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import dynamic from "next/dynamic";

const QrScanner = dynamic(() => import("@/components/QrScanner"), { ssr: false });
const BarcodeScanner = dynamic(() => import("@/components/BarcodeScanner"), { ssr: false });

type Step = "scan" | "form" | "done";

interface DeviceData {
  tabId: string;
  isEnrolled: boolean;
  ownerName?: string;
  ownerEmail?: string;
  ownerClass?: string;
}

export default function EnrollPage() {
  const [step, setStep] = useState<Step>("scan");
  const [device, setDevice] = useState<DeviceData | null>(null);
  const [form, setForm] = useState({ ownerName: "", ownerEmail: "", ownerClass: "", ownerPhone: "", imei: "" });
  const [saving, setSaving] = useState(false);
  const [scanned, setScanned] = useState<string>("");
  const [showImeiScanner, setShowImeiScanner] = useState(false);

  // Allow manual ID entry as fallback
  const [manualId, setManualId] = useState("");

  async function lookupDevice(tabId: string) {
    const trimmed = tabId.trim().toUpperCase();
    if (!/^TAB-[A-Z0-9]{6}$/.test(trimmed)) {
      toast.error("Format d'ID invalide (ex: TAB-ABC123)");
      return;
    }
    try {
      const res = await fetch(`/api/devices/${trimmed}`);
      if (res.status === 404) {
        toast.error("Appareil non trouvé. Générez d'abord son ID.");
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      const d: DeviceData = data.device;
      setDevice(d);
      setForm({
        ownerName: d.ownerName ?? "",
        ownerEmail: d.ownerEmail ?? "",
        ownerClass: d.ownerClass ?? "",
        ownerPhone: (d as DeviceData & { ownerPhone?: string }).ownerPhone ?? "",
        imei: (d as DeviceData & { imei?: string }).imei ?? "",
      });
      setStep("form");
    } catch {
      toast.error("Erreur lors de la recherche de l'appareil");
    }
  }

  function handleScan(value: string) {
    if (scanned) return; // prevent double-scan
    setScanned(value);
    lookupDevice(value);
  }

  async function handleSave() {
    if (!device) return;
    if (!form.ownerName.trim()) { toast.error("Le nom est requis"); return; }
    if (!form.ownerClass.trim()) { toast.error("La classe est requise"); return; }
    setSaving(true);
    try {
      const res = await fetch(`/api/devices/${device.tabId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, isEnrolled: true }),
      });
      if (!res.ok) throw new Error();
      setStep("done");
    } catch {
      toast.error("Erreur lors de l'enrôlement");
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setStep("scan");
    setDevice(null);
    setScanned("");
    setManualId("");
    setForm({ ownerName: "", ownerEmail: "", ownerClass: "", ownerPhone: "", imei: "" });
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
            Enrôlement d&apos;appareil
          </h1>
          {/* Step indicator */}
          <div className="flex items-center gap-2 mt-3">
            {(["scan", "form", "done"] as Step[]).map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    background: step === s ? "var(--amber)" : (["scan", "form", "done"].indexOf(step) > i ? "oklch(60% 0.14 148)" : "oklch(35% 0.06 252)"),
                    color: "#fff",
                  }}
                >
                  {["scan", "form", "done"].indexOf(step) > i ? "✓" : i + 1}
                </div>
                <span className="text-xs" style={{ color: step === s ? "var(--amber)" : "oklch(55% 0.04 252)" }}>
                  {s === "scan" ? "Scanner" : s === "form" ? "Infos" : "Terminé"}
                </span>
                {i < 2 && <div className="w-8 h-px" style={{ background: "oklch(35% 0.06 252)" }} />}
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-6 max-w-5xl mx-auto">
        {/* STEP 1: Scan */}
        {step === "scan" && (
          <div className="space-y-5">
            <section className="rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
              <h2 className="text-base font-bold mb-4" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
                Scanner le QR code de la tablette
              </h2>
              <QrScanner onScan={handleScan} />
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
                  onKeyDown={(e) => e.key === "Enter" && lookupDevice(manualId)}
                />
                <button
                  onClick={() => lookupDevice(manualId)}
                  className="rounded-xl px-4 py-3 font-semibold text-white tap-target"
                  style={{ background: "var(--navy)" }}
                >
                  OK
                </button>
              </div>
            </section>
          </div>
        )}

        {/* STEP 2: Form */}
        {step === "form" && device && (
          <div className="space-y-4">
            <div
              className="rounded-2xl px-5 py-3 flex items-center gap-3"
              style={{ background: "oklch(93% 0.04 252)" }}
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="var(--navy)" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <div>
                <p className="font-mono font-bold text-sm" style={{ color: "var(--navy)" }}>{device.tabId}</p>
                {device.isEnrolled && (
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Déjà enrôlé — mise à jour possible
                  </p>
                )}
              </div>
            </div>

            <section className="rounded-2xl p-5 shadow-sm space-y-4" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
              <h2 className="text-base font-bold" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
                Informations du possesseur
              </h2>

              {[
                { label: "Nom complet *", key: "ownerName", placeholder: "Ex: Jean Dupont", type: "text" },
                { label: "Email", key: "ownerEmail", placeholder: "jean.dupont@lycee.fr", type: "email" },
                { label: "Classe *", key: "ownerClass", placeholder: "Ex: 3ème A, Terminale B…", type: "text" },
                { label: "Téléphone", key: "ownerPhone", placeholder: "Ex: 06 12 34 56 78", type: "tel" },
              ].map(({ label, key, placeholder, type }) => (
                <div key={key}>
                  <label className="block text-sm font-semibold mb-1.5" style={{ color: "var(--text-primary)" }}>
                    {label}
                  </label>
                  <input
                    type={type}
                    value={form[key as keyof typeof form]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 transition-all tap-target"
                    style={{ borderColor: "var(--border)", color: "var(--text-primary)", background: "var(--surface)" }}
                  />
                </div>
              ))}

              {/* IMEI field with barcode scanner */}
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: "var(--text-primary)" }}>
                  IMEI
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.imei}
                    onChange={(e) => setForm((f) => ({ ...f, imei: e.target.value }))}
                    placeholder="Ex: 123456789012345"
                    className="flex-1 rounded-xl border px-4 py-3 text-sm font-mono outline-none focus:ring-2 transition-all tap-target"
                    style={{ borderColor: "var(--border)", color: "var(--text-primary)", background: "var(--surface)" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowImeiScanner((v) => !v)}
                    className="rounded-xl px-3 py-3 flex items-center justify-center tap-target transition-colors"
                    style={{
                      background: showImeiScanner ? "var(--navy)" : "oklch(93% 0.04 252)",
                      color: showImeiScanner ? "#fff" : "var(--navy)",
                    }}
                    title="Scanner le code-barres IMEI"
                  >
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h1M4 10h1M4 14h1M4 18h1M8 4v16M16 4v16M20 6h-1M20 10h-1M20 14h-1M20 18h-1" />
                    </svg>
                  </button>
                </div>
                {showImeiScanner && (
                  <div className="mt-3">
                    <BarcodeScanner
                      onScan={(value) => {
                        setForm((f) => ({ ...f, imei: value }));
                        setShowImeiScanner(false);
                      }}
                      onClose={() => setShowImeiScanner(false)}
                    />
                  </div>
                )}
              </div>
            </section>

            <div className="flex gap-3">
              <button
                onClick={reset}
                className="flex-1 rounded-xl py-3 font-semibold tap-target"
                style={{ background: "oklch(93% 0.03 252)", color: "var(--navy)" }}
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-[2] rounded-xl py-3 font-semibold text-white tap-target disabled:opacity-60"
                style={{ background: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
              >
                {saving ? "Enregistrement…" : "Enrôler l'appareil"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Done */}
        {step === "done" && device && (
          <div className="text-center space-y-6 pt-8">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
              style={{ background: "oklch(92% 0.1 148)" }}
            >
              <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="oklch(45% 0.18 148)" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
                Appareil enrôlé !
              </h2>
              <p className="font-mono font-semibold" style={{ color: "var(--text-muted)" }}>{device.tabId}</p>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{form.ownerName} · {form.ownerClass}</p>
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={reset}
                className="rounded-xl px-6 py-3 font-semibold tap-target"
                style={{ background: "var(--navy)", color: "#fff", fontFamily: "var(--font-space-grotesk)" }}
              >
                Enrôler un autre
              </button>
              <Link
                href={`/devices/${device.tabId}`}
                className="rounded-xl px-6 py-3 font-semibold tap-target"
                style={{ background: "oklch(93% 0.04 252)", color: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
              >
                Voir l&apos;appareil
              </Link>
            </div>
          </div>
        )}
      </main>

    </div>
  );
}
