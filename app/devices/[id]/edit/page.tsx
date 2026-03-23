"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import dynamic from "next/dynamic";

const BarcodeScanner = dynamic(() => import("@/components/BarcodeScanner"), {
  ssr: false,
});

interface DeviceData {
  tabId: string;
  isEnrolled: boolean;
  ownerName?: string;
  ownerEmail?: string;
  ownerClass?: string;
  ownerPhone?: string;
  imei?: string;
}

export default function EditDevicePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [device, setDevice] = useState<DeviceData | null>(null);
  const [form, setForm] = useState({
    ownerName: "",
    ownerEmail: "",
    ownerClass: "",
    ownerPhone: "",
    imei: "",
  });
  const [showImeiScanner, setShowImeiScanner] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/devices/${id.toUpperCase()}`);
        if (!res.ok) {
          toast.error("Appareil introuvable");
          router.push("/devices");
          return;
        }
        const data = await res.json();
        const d: DeviceData = data.device;
        setDevice(d);
        setForm({
          ownerName: d.ownerName ?? "",
          ownerEmail: d.ownerEmail ?? "",
          ownerClass: d.ownerClass ?? "",
          ownerPhone: d.ownerPhone ?? "",
          imei: d.imei ?? "",
        });
      } catch {
        toast.error("Erreur de chargement");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  async function handleSave() {
    if (!device) return;
    if (!form.ownerName.trim()) {
      toast.error("Le nom est requis");
      return;
    }
    if (!form.ownerClass.trim()) {
      toast.error("La classe est requise");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/devices/${device.tabId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, isEnrolled: true }),
      });
      if (!res.ok) throw new Error();
      toast.success("Modifications enregistrées");
      router.push(`/devices/${device.tabId}`);
    } catch {
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    {
      label: "Nom complet",
      key: "ownerName",
      placeholder: "Ex: Jean Dupont",
      type: "text",
      required: true,
    },
    {
      label: "Email",
      key: "ownerEmail",
      placeholder: "jean.dupont@lycee.fr",
      type: "email",
      required: false,
    },
    {
      label: "Classe",
      key: "ownerClass",
      placeholder: "Ex: 3ème A, Terminale B…",
      type: "text",
      required: true,
    },
    {
      label: "Téléphone",
      key: "ownerPhone",
      placeholder: "Ex: 06 12 34 56 78",
      type: "tel",
      required: false,
    },
  ];

  return (
    <div className="min-h-screen" style={{ background: "var(--surface)" }}>
      <Toaster position="top-center" />

      {/* Header */}
      <header
        className="px-6 pt-10 pb-6 lg:pt-12 lg:pb-8"
        style={{ background: "var(--navy)" }}
      >
        <div className="max-w-3xl mx-auto">
          <Link
            href={device ? `/devices/${device.tabId}` : "/devices"}
            className="flex items-center gap-2 mb-4 opacity-70 hover:opacity-100 transition-opacity"
          >
            <svg
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 24 24"
              stroke="#fff"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span className="text-sm text-white">Retour</span>
          </Link>
          {device && (
            <p
              className="font-mono font-bold text-sm mb-1"
              style={{ color: "var(--amber)" }}
            >
              {device.tabId}
            </p>
          )}
          <h1
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            Modifier l&apos;appareil
          </h1>
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-6 pb-8 max-w-3xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div
              className="w-8 h-8 rounded-full border-3 border-t-transparent animate-spin"
              style={{ borderColor: "var(--navy)", borderTopColor: "transparent" }}
            />
          </div>
        ) : device ? (
          <div className="space-y-5">
            {/* Device ID banner */}
            <div
              className="rounded-2xl px-5 py-4 flex items-center gap-3"
              style={{ background: "oklch(93% 0.04 252)" }}
            >
              <svg
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
                stroke="var(--navy)"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
              <div>
                <p
                  className="font-mono font-bold text-sm"
                  style={{ color: "var(--navy)" }}
                >
                  {device.tabId}
                </p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Modification des informations
                </p>
              </div>
            </div>

            {/* Form */}
            <section
              className="rounded-2xl p-5 shadow-sm space-y-4"
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border)",
              }}
            >
              <h2
                className="text-base font-bold"
                style={{
                  fontFamily: "var(--font-space-grotesk)",
                  color: "var(--navy)",
                }}
              >
                Informations du possesseur
              </h2>

              {fields.map(({ label, key, placeholder, type, required }) => (
                <div key={key}>
                  <label
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {label}
                    {required && (
                      <span style={{ color: "oklch(55% 0.2 25)" }}> *</span>
                    )}
                  </label>
                  <input
                    type={type}
                    value={form[key as keyof typeof form]}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, [key]: e.target.value }))
                    }
                    placeholder={placeholder}
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 transition-all tap-target"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--text-primary)",
                      background: "var(--surface)",
                    }}
                  />
                </div>
              ))}

              {/* IMEI field with barcode scanner */}
              <div>
                <label
                  className="block text-sm font-semibold mb-1.5"
                  style={{ color: "var(--text-primary)" }}
                >
                  IMEI
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.imei}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, imei: e.target.value }))
                    }
                    placeholder="Ex: 123456789012345"
                    className="flex-1 rounded-xl border px-4 py-3 text-sm font-mono outline-none focus:ring-2 transition-all tap-target"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--text-primary)",
                      background: "var(--surface)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowImeiScanner((v) => !v)}
                    className="rounded-xl px-3 py-3 flex items-center justify-center tap-target transition-colors"
                    style={{
                      background: showImeiScanner
                        ? "var(--navy)"
                        : "oklch(93% 0.04 252)",
                      color: showImeiScanner ? "#fff" : "var(--navy)",
                    }}
                    title="Scanner le code-barres IMEI"
                  >
                    <svg
                      width="20"
                      height="20"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 6h1M4 10h1M4 14h1M4 18h1M8 4v16M16 4v16M20 6h-1M20 10h-1M20 14h-1M20 18h-1"
                      />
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

            {/* Action buttons */}
            <div className="flex gap-3">
              <Link
                href={`/devices/${device.tabId}`}
                className="flex-1 rounded-xl py-3 font-semibold text-center tap-target"
                style={{
                  background: "oklch(93% 0.03 252)",
                  color: "var(--navy)",
                }}
              >
                Annuler
              </Link>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-[2] rounded-xl py-3 font-semibold text-white tap-target disabled:opacity-60 transition-opacity"
                style={{
                  background: "var(--navy)",
                  fontFamily: "var(--font-space-grotesk)",
                }}
              >
                {saving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </div>
        ) : (
          <div
            className="rounded-2xl p-8 text-center"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border)",
            }}
          >
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Appareil introuvable.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
