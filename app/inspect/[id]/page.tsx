"use client";
import { useState, useRef, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";

type ComponentState = "bon" | "endommagé" | "absent";
type OverallState = "bon" | "moyen" | "mauvais";
type BatteryLevel = "≥80%" | "50-79%" | "20-49%" | "<20%" | "inconnu";

interface ComponentCheck {
  state: ComponentState;
  notes: string;
}
interface OptionalComponent {
  present: boolean;
  state: ComponentState;
  notes: string;
}

interface FormData {
  inspectorName: string;
  screen: ComponentCheck;
  usbPort: ComponentCheck;
  buttons: ComponentCheck;
  battery: { level: BatteryLevel; state: ComponentState; notes: string };
  casing: ComponentCheck;
  charger: OptionalComponent;
  pouch: OptionalComponent;
  overallState: OverallState;
  globalNotes: string;
  images: string[];
}

const stateOptions: { value: ComponentState; label: string; color: string }[] = [
  { value: "bon", label: "Bon", color: "var(--ok)" },
  { value: "endommagé", label: "Endommagé", color: "var(--warn)" },
  { value: "absent", label: "Absent", color: "var(--danger)" },
];

const overallOptions: { value: OverallState; label: string; color: string }[] = [
  { value: "bon", label: "Bon état", color: "var(--ok)" },
  { value: "moyen", label: "État moyen", color: "var(--warn)" },
  { value: "mauvais", label: "Mauvais état", color: "var(--danger)" },
];

const batteryLevels: BatteryLevel[] = ["≥80%", "50-79%", "20-49%", "<20%", "inconnu"];

function StateSelector({
  value,
  onChange,
}: {
  value: ComponentState;
  onChange: (v: ComponentState) => void;
}) {
  return (
    <div className="flex gap-2">
      {stateOptions.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className="flex-1 rounded-xl py-2 text-xs font-semibold transition-all tap-target"
          style={{
            background: value === opt.value ? opt.color : "oklch(93% 0.02 252)",
            color: value === opt.value ? "#fff" : "var(--text-muted)",
            border: `1.5px solid ${value === opt.value ? opt.color : "transparent"}`,
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function NotesInput({
  value,
  onChange,
  placeholder = "Remarques (optionnel)…",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={2}
      className="w-full rounded-xl border px-3 py-2.5 text-sm resize-none outline-none focus:ring-2 transition-all mt-2"
      style={{ borderColor: "var(--border)", color: "var(--text-primary)", background: "var(--surface)" }}
    />
  );
}

function ComponentCard({
  title,
  icon,
  check,
  onChange,
}: {
  title: string;
  icon: React.ReactNode;
  check: ComponentCheck;
  onChange: (c: ComponentCheck) => void;
}) {
  return (
    <div className="rounded-2xl p-4 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
      <div className="flex items-center gap-2 mb-3">
        <span style={{ color: "var(--navy)" }}>{icon}</span>
        <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
          {title}
        </h3>
      </div>
      <StateSelector value={check.state} onChange={(state) => onChange({ ...check, state })} />
      {check.state !== "bon" && (
        <NotesInput value={check.notes} onChange={(notes) => onChange({ ...check, notes })} />
      )}
    </div>
  );
}

function OptionalComponentCard({
  title,
  icon,
  component,
  onChange,
}: {
  title: string;
  icon: React.ReactNode;
  component: OptionalComponent;
  onChange: (c: OptionalComponent) => void;
}) {
  return (
    <div className="rounded-2xl p-4 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span style={{ color: "var(--navy)" }}>{icon}</span>
          <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
            {title}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => onChange({ ...component, present: !component.present })}
          className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all"
          style={{
            background: component.present ? "oklch(92% 0.08 148)" : "oklch(93% 0.02 252)",
            color: component.present ? "oklch(38% 0.14 148)" : "var(--text-muted)",
          }}
        >
          {component.present ? "Présent" : "Absent"}
        </button>
      </div>
      {component.present && (
        <>
          <StateSelector
            value={component.state}
            onChange={(state) => onChange({ ...component, state })}
          />
          {component.state !== "bon" && (
            <NotesInput
              value={component.notes}
              onChange={(notes) => onChange({ ...component, notes })}
            />
          )}
        </>
      )}
    </div>
  );
}

const initialForm: FormData = {
  inspectorName: "",
  screen: { state: "bon", notes: "" },
  usbPort: { state: "bon", notes: "" },
  buttons: { state: "bon", notes: "" },
  battery: { level: "inconnu", state: "bon", notes: "" },
  casing: { state: "bon", notes: "" },
  charger: { present: true, state: "bon", notes: "" },
  pouch: { present: true, state: "bon", notes: "" },
  overallState: "bon",
  globalNotes: "",
  images: [],
};

export default function InspectFormPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: tabId } = use(params);
  const router = useRouter();
  const [form, setForm] = useState<FormData>(initialForm);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function update<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleImageUpload(file: File) {
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Upload échoué");
      }
      const data = await res.json();
      update("images", [...form.images, data.url]);
      toast.success("Photo ajoutée");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur upload");
    } finally {
      setUploadingImage(false);
    }
  }

  function removeImage(url: string) {
    update("images", form.images.filter((u) => u !== url));
  }

  async function handleSubmit() {
    if (!form.inspectorName.trim()) {
      toast.error("Votre nom est requis");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/inspections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, deviceTabId: tabId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      toast.success("Inspection enregistrée !");
      router.push(`/devices/${tabId}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  }

  const iconScreen = (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  );
  const iconUsb = (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v10M8 6l4-4 4 4M5 18a3 3 0 006 0 3 3 0 006 0M8 18h8" />
    </svg>
  );
  const iconButtons = (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="3" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.07 4.93A10 10 0 1 0 4.93 19.07" />
    </svg>
  );
  const iconBattery = (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="2" y="7" width="16" height="10" rx="2" ry="2" /><path strokeLinecap="round" strokeLinejoin="round" d="M22 11v2" />
    </svg>
  );
  const iconCasing = (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  );
  const iconCharger = (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
  const iconPouch = (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  );

  return (
    <div className="min-h-screen" style={{ background: "var(--surface)" }}>
      <Toaster position="top-center" />

      {/* Header */}
      <header className="px-6 pt-10 pb-6 lg:pt-12 lg:pb-8" style={{ background: "var(--navy)" }}>
        <div className="max-w-5xl mx-auto">
          <Link href="/inspect" className="flex items-center gap-2 mb-4 opacity-70 hover:opacity-100 transition-opacity">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm text-white">Scanner</span>
          </Link>
          <p className="text-sm font-mono font-semibold mb-1" style={{ color: "var(--amber)" }}>{tabId}</p>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Fiche d&apos;inspection
          </h1>
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-6 max-w-5xl mx-auto space-y-4">
        {/* Inspector name */}
        <div className="rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <label className="block text-sm font-bold mb-2" style={{ color: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}>
            Votre nom (inspecteur) *
          </label>
          <input
            type="text"
            value={form.inspectorName}
            onChange={(e) => update("inspectorName", e.target.value)}
            placeholder="Prénom Nom"
            className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 transition-all tap-target"
            style={{ borderColor: "var(--border)", color: "var(--text-primary)", background: "var(--surface)" }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Screen */}
        <ComponentCard title="Écran" icon={iconScreen} check={form.screen} onChange={(v) => update("screen", v)} />

        {/* USB Port */}
        <ComponentCard title="Port USB" icon={iconUsb} check={form.usbPort} onChange={(v) => update("usbPort", v)} />

        {/* Buttons */}
        <ComponentCard title="Boutons" icon={iconButtons} check={form.buttons} onChange={(v) => update("buttons", v)} />

        {/* Battery */}
        <div className="rounded-2xl p-4 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center gap-2 mb-3">
            <span style={{ color: "var(--navy)" }}>{iconBattery}</span>
            <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
              Batterie
            </h3>
          </div>
          <div className="mb-3">
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>Niveau de charge</p>
            <div className="flex gap-1.5 flex-wrap">
              {batteryLevels.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => update("battery", { ...form.battery, level: lvl })}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-all"
                  style={{
                    background: form.battery.level === lvl ? "var(--navy)" : "oklch(93% 0.02 252)",
                    color: form.battery.level === lvl ? "#fff" : "var(--text-muted)",
                  }}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
          <StateSelector
            value={form.battery.state}
            onChange={(state) => update("battery", { ...form.battery, state })}
          />
          {form.battery.state !== "bon" && (
            <NotesInput
              value={form.battery.notes}
              onChange={(notes) => update("battery", { ...form.battery, notes })}
            />
          )}
        </div>

        {/* Casing */}
        <ComponentCard title="Coque / Boîtier" icon={iconCasing} check={form.casing} onChange={(v) => update("casing", v)} />

        {/* Charger */}
        <OptionalComponentCard title="Chargeur" icon={iconCharger} component={form.charger} onChange={(v) => update("charger", v)} />

        {/* Pouch */}
        <OptionalComponentCard title="Pochette de protection" icon={iconPouch} component={form.pouch} onChange={(v) => update("pouch", v)} />
        </div>

        {/* Overall state */}
        <div className="rounded-2xl p-4 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <h3 className="font-bold text-sm mb-3" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
            État général de l&apos;appareil
          </h3>
          <div className="flex gap-2">
            {overallOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update("overallState", opt.value)}
                className="flex-1 rounded-xl py-2.5 text-xs font-bold transition-all tap-target"
                style={{
                  background: form.overallState === opt.value ? opt.color : "oklch(93% 0.02 252)",
                  color: form.overallState === opt.value ? "#fff" : "var(--text-muted)",
                  border: `1.5px solid ${form.overallState === opt.value ? opt.color : "transparent"}`,
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Global notes */}
        <div className="rounded-2xl p-4 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <h3 className="font-bold text-sm mb-2" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
            Remarques générales
          </h3>
          <textarea
            value={form.globalNotes}
            onChange={(e) => update("globalNotes", e.target.value)}
            placeholder="Autres observations, notes libres…"
            rows={3}
            className="w-full rounded-xl border px-3 py-2.5 text-sm resize-none outline-none focus:ring-2 transition-all"
            style={{ borderColor: "var(--border)", color: "var(--text-primary)", background: "var(--surface)" }}
          />
        </div>

        {/* Photo upload */}
        <div className="rounded-2xl p-4 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
              Photos ({form.images.length})
            </h3>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingImage}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold tap-target disabled:opacity-60"
              style={{ background: "var(--amber)", color: "var(--navy)" }}
            >
              {uploadingImage ? (
                "Upload…"
              ) : (
                <>
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Ajouter
                </>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImageUpload(f);
                e.target.value = "";
              }}
            />
          </div>

          {form.images.length === 0 ? (
            <div
              className="border-2 border-dashed rounded-xl py-8 text-center text-sm cursor-pointer"
              style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
              onClick={() => fileInputRef.current?.click()}
            >
              Aucune photo. Appuyez pour en ajouter.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {form.images.map((url, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: "oklch(20% 0.06 25 / 0.85)" }}
                  >
                    <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="w-full rounded-2xl py-4 font-bold text-white text-base transition-all active:scale-[0.98] disabled:opacity-60 tap-target shadow-lg"
          style={{ background: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
        >
          {saving ? "Enregistrement…" : "Valider l'inspection"}
        </button>
      </main>
    </div>
  );
}
