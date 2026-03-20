import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Device from "@/lib/models/device";
import NavBar from "@/components/NavBar";
import StatusBadge from "@/components/StatusBadge";
import Inspection from "@/lib/models/inspection";

interface DeviceWithCount {
  _id: string;
  tabId: string;
  isEnrolled: boolean;
  ownerName: string;
  ownerEmail: string;
  ownerClass: string;
  createdAt: Date;
  enrolledAt?: Date;
  inspectionCount: number;
}

async function getDevices(): Promise<DeviceWithCount[]> {
  await connectDB();
  const devices = await Device.find({}).sort({ createdAt: -1 }).lean();

  // Count inspections per device
  const tabIds = devices.map((d) => d.tabId);
  const counts = await Inspection.aggregate([
    { $match: { deviceTabId: { $in: tabIds } } },
    { $group: { _id: "$deviceTabId", count: { $sum: 1 } } },
  ]);
  const countMap: Record<string, number> = {};
  for (const c of counts) countMap[c._id] = c.count;

  return devices.map((d) => ({
    _id: String(d._id),
    tabId: d.tabId,
    isEnrolled: d.isEnrolled,
    ownerName: d.ownerName,
    ownerEmail: d.ownerEmail,
    ownerClass: d.ownerClass,
    createdAt: d.createdAt as Date,
    enrolledAt: d.enrolledAt as Date | undefined,
    inspectionCount: countMap[d.tabId] ?? 0,
  }));
}

export const dynamic = "force-dynamic";

export default async function DevicesPage() {
  const devices = await getDevices();
  const enrolled = devices.filter((d) => d.isEnrolled);
  const unenrolled = devices.filter((d) => !d.isEnrolled);

  return (
    <div className="min-h-screen pb-28" style={{ background: "var(--surface)" }}>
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
            Appareils
          </h1>
          <div className="flex gap-4 mt-2 text-sm" style={{ color: "oklch(80% 0.04 252)" }}>
            <span><strong className="text-white">{devices.length}</strong> total</span>
            <span><strong className="text-white">{enrolled.length}</strong> enrôlés</span>
            <span><strong className="text-white">{unenrolled.length}</strong> non enrôlés</span>
          </div>
        </div>
      </header>

      <main className="px-4 pt-6 max-w-2xl mx-auto space-y-6">
        {enrolled.length > 0 && (
          <section>
            <p className="text-xs font-semibold uppercase tracking-widest mb-3 px-1" style={{ color: "var(--text-muted)", fontFamily: "var(--font-space-grotesk)" }}>
              Enrôlés ({enrolled.length})
            </p>
            <div className="space-y-2">
              {enrolled.map((d) => (
                <Link
                  key={d._id}
                  href={`/devices/${d.tabId}`}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3.5 shadow-sm transition-all active:scale-[0.98]"
                  style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: "oklch(22% 0.08 252 / 0.08)" }}
                  >
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="var(--navy)" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-mono font-bold text-sm" style={{ color: "var(--navy)" }}>{d.tabId}</p>
                      {d.inspectionCount > 0 && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "oklch(93% 0.04 252)", color: "var(--navy)" }}>
                          {d.inspectionCount} inspection{d.inspectionCount > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                    <p className="text-sm truncate" style={{ color: "var(--text-primary)" }}>{d.ownerName}</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>{d.ownerClass} {d.ownerEmail ? `· ${d.ownerEmail}` : ""}</p>
                  </div>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="var(--text-muted)" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          </section>
        )}

        {unenrolled.length > 0 && (
          <section>
            <p className="text-xs font-semibold uppercase tracking-widest mb-3 px-1" style={{ color: "var(--text-muted)", fontFamily: "var(--font-space-grotesk)" }}>
              Non enrôlés ({unenrolled.length})
            </p>
            <div className="grid grid-cols-2 gap-2">
              {unenrolled.map((d) => (
                <Link
                  key={d._id}
                  href={`/devices/${d.tabId}`}
                  className="flex flex-col gap-0.5 rounded-xl px-3 py-2.5 transition-all active:scale-[0.97]"
                  style={{ background: "oklch(93% 0.02 252)", border: "1px solid var(--border)" }}
                >
                  <p className="font-mono font-semibold text-xs" style={{ color: "var(--navy)" }}>{d.tabId}</p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>Non enrôlé</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {devices.length === 0 && (
          <div className="text-center py-16">
            <p className="text-base font-semibold mb-2" style={{ color: "var(--text-muted)" }}>Aucun appareil</p>
            <Link
              href="/admin"
              className="text-sm underline"
              style={{ color: "var(--navy)" }}
            >
              Générer des IDs dans l&apos;administration
            </Link>
          </div>
        )}
      </main>

      <NavBar />
    </div>
  );
}
