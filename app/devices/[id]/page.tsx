import { notFound } from "next/navigation";
import Link from "next/link";
import { getDevice, getInspections } from "@/lib/localdb";
import StatusBadge from "@/components/StatusBadge";
import { IInspection } from "@/lib/models/inspection";

export const dynamic = "force-dynamic";

async function getData(tabId: string) {
  const device = getDevice(tabId);
  if (!device) return null;
  const inspections = getInspections({ deviceTabId: tabId });
  return { device, inspections };
}

function formatDate(d: Date | string) {
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function InspectionCard({ insp }: { insp: IInspection & { _id: unknown } }) {
  return (
    <details className="rounded-2xl shadow-sm overflow-hidden" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
      <summary
        className="flex items-center gap-3 px-5 py-4 cursor-pointer list-none select-none"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        <StatusBadge state={insp.overallState} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
            {insp.inspectorName}
          </p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {formatDate(insp.inspectedAt)}
          </p>
        </div>
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="var(--text-muted)" strokeWidth={2} className="details-chevron shrink-0 transition-transform">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </summary>

      <div className="px-5 pb-5 pt-1 space-y-3 border-t" style={{ borderColor: "var(--border)" }}>
        {/* Components grid */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Écran", state: insp.screen.state, notes: insp.screen.notes },
            { label: "Port USB", state: insp.usbPort.state, notes: insp.usbPort.notes },
            { label: "Boutons", state: insp.buttons.state, notes: insp.buttons.notes },
            { label: "Batterie", state: insp.battery.state, notes: `Niveau: ${insp.battery.level}${insp.battery.notes ? ` · ${insp.battery.notes}` : ""}` },
            { label: "Boîtier", state: insp.casing.state, notes: insp.casing.notes },
          ].map(({ label, state, notes }) => (
            <div key={label} className="rounded-xl p-3" style={{ background: "var(--surface)" }}>
              <p className="text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>{label}</p>
              <StatusBadge state={state as "bon" | "endommagé" | "absent"} />
              {notes && <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{notes}</p>}
            </div>
          ))}

          {/* Charger */}
          <div className="rounded-xl p-3" style={{ background: "var(--surface)" }}>
            <p className="text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>Chargeur</p>
            {insp.charger.present ? (
              <StatusBadge state={insp.charger.state} />
            ) : (
              <StatusBadge state="absent" />
            )}
          </div>

          {/* Pouch */}
          <div className="rounded-xl p-3" style={{ background: "var(--surface)" }}>
            <p className="text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>Pochette</p>
            {insp.pouch.present ? (
              <StatusBadge state={insp.pouch.state} />
            ) : (
              <StatusBadge state="absent" />
            )}
          </div>
        </div>

        {insp.globalNotes && (
          <div className="rounded-xl p-3" style={{ background: "var(--surface)" }}>
            <p className="text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>Remarques</p>
            <p className="text-sm" style={{ color: "var(--text-primary)" }}>{insp.globalNotes}</p>
          </div>
        )}

        {insp.images && insp.images.length > 0 && (
          <div>
            <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>Photos ({insp.images.length})</p>
            <div className="grid grid-cols-3 gap-2">
              {insp.images.map((url, i) => (
                <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="aspect-square rounded-xl overflow-hidden block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </details>
  );
}

export default async function DeviceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getData(id.toUpperCase());
  if (!data) notFound();
  const { device, inspections } = data;

  return (
    <div className="min-h-screen" style={{ background: "var(--surface)" }}>
      {/* Header */}
      <header className="px-6 pt-10 pb-6 lg:pt-12 lg:pb-8" style={{ background: "var(--navy)" }}>
        <div className="max-w-5xl mx-auto">
          <Link href="/devices" className="flex items-center gap-2 mb-4 opacity-70 hover:opacity-100 transition-opacity">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm text-white">Appareils</span>
          </Link>
          <p className="font-mono font-bold text-sm mb-1" style={{ color: "var(--amber)" }}>{device.tabId}</p>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            {(device.isEnrolled === true || device.isEnrolled as unknown === "TRUE") ? device.ownerName || "Appareil enrôlé" : "Non enrôlé"}
          </h1>
          {(device.isEnrolled === true || device.isEnrolled as unknown === "TRUE") && (
            <p className="text-sm mt-1" style={{ color: "oklch(75% 0.04 252)" }}>
              {device.ownerClass}
              {device.ownerEmail ? ` · ${device.ownerEmail}` : ""}
            </p>
          )}
        </div>
      </header>

      <main className="px-4 lg:px-8 pt-6 max-w-5xl mx-auto space-y-5">
        <div className="lg:grid lg:grid-cols-3 lg:gap-6 space-y-5 lg:space-y-0">
        {/* Device info card */}
        <div className="lg:col-span-2 rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wide" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--text-muted)" }}>
              Informations
            </h2>
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{
                background: (device.isEnrolled === true || device.isEnrolled as unknown === "TRUE") ? "oklch(92% 0.08 148)" : "oklch(93% 0.02 252)",
                color: (device.isEnrolled === true || device.isEnrolled as unknown === "TRUE") ? "oklch(38% 0.14 148)" : "var(--text-muted)",
              }}
            >
              {(device.isEnrolled === true || device.isEnrolled as unknown === "TRUE") ? "Enrôlé" : "Non enrôlé"}
            </span>
          </div>
          <dl className="space-y-2">
            {[
              { label: "ID", value: device.tabId, mono: true },
              { label: "Créé le", value: formatDate(device.createdAt) },
              ...(device.isEnrolled === true || device.isEnrolled as unknown === "TRUE"
                ? [
                    { label: "Propriétaire", value: device.ownerName },
                    { label: "Email", value: device.ownerEmail || "—" },
                    { label: "Téléphone", value: (device as typeof device & { ownerPhone?: string }).ownerPhone || "—" },
                    { label: "Classe", value: device.ownerClass },
                    { label: "IMEI", value: device.imei || "—", mono: true },
                    { label: "Enrôlé le", value: device.enrolledAt ? formatDate(device.enrolledAt) : "—" },
                  ]
                : []),
            ].map(({ label, value, mono }) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-sm" style={{ color: "var(--text-muted)" }}>{label}</dt>
                <dd className={`text-sm font-semibold text-right ${mono ? "font-mono" : ""}`} style={{ color: "var(--text-primary)" }}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 lg:self-start">
          <Link
            href={`/inspect/${device.tabId}`}
            className="flex items-center justify-center gap-2 rounded-2xl py-3 font-semibold text-white text-sm tap-target hover:opacity-90 transition-opacity"
            style={{ background: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            Inspecter
          </Link>
          <Link
            href={`/devices/${device.tabId}/edit`}
            className="flex items-center justify-center gap-2 rounded-2xl py-3 font-semibold text-sm tap-target hover:opacity-90 transition-opacity"
            style={{ background: "oklch(93% 0.04 252)", color: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            {(device.isEnrolled === true || device.isEnrolled as unknown === "TRUE") ? "Modifier" : "Enrôler"}
          </Link>
        </div>
        </div>

        {/* Inspection history */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-widest mb-3 px-1" style={{ color: "var(--text-muted)", fontFamily: "var(--font-space-grotesk)" }}>
            Historique d&apos;inspections ({inspections.length})
          </p>
          {inspections.length === 0 ? (
            <div className="rounded-2xl p-8 text-center" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Aucune inspection pour cet appareil.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {inspections.map((insp) => (
                <InspectionCard key={String(insp._id)} insp={insp as unknown as IInspection & { _id: unknown }} />
              ))}
            </div>
          )}
        </section>
      </main>

    </div>
  );
}
