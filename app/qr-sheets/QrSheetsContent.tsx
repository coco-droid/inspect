"use client";
import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import toast, { Toaster } from "react-hot-toast";

interface Device {
  _id: string;
  tabId: string;
  isEnrolled: boolean;
}

/**
 * A4 QR Sheet Layout Calculator
 *
 * A4 = 210mm × 297mm
 * Margins: 10mm each side → usable 190mm × 277mm
 *
 * Layout 10/page (2 cols × 5 rows):
 *   col gap = 5mm → sticker W = (190 - 5) / 2 = 92.5mm
 *   row gap = 5mm × 4 = 20mm → sticker H = (277 - 20) / 5 = 51.4mm
 *   QR size = 38mm, text height ~8mm, padding 2mm → 48mm < 51.4mm ✓
 *
 * Layout 15/page (3 cols × 5 rows):
 *   col gaps = 5mm × 2 = 10mm → sticker W = (190 - 10) / 3 = 60mm
 *   row gap = same → sticker H = 51.4mm
 *   QR size = 30mm, text ~8mm → 40mm < 51.4mm ✓
 */

const LAYOUT = {
  10: { cols: 2, rows: 5, qrSize: 38 },
  15: { cols: 3, rows: 5, qrSize: 30 },
} as const;

const MARGIN = 10; // mm
const GAP = 5; // mm
const A4 = { w: 210, h: 297 }; // mm
const USABLE = { w: A4.w - 2 * MARGIN, h: A4.h - 2 * MARGIN }; // 190 × 277

function getStickerDims(perPage: 10 | 15) {
  const { cols, rows } = LAYOUT[perPage];
  const w = (USABLE.w - (cols - 1) * GAP) / cols;
  const h = (USABLE.h - (rows - 1) * GAP) / rows;
  return { w, h };
}

async function generatePDF(ids: string[], perPage: 10 | 15) {
  const { jsPDF } = await import("jspdf");
  const QRCode = (await import("qrcode")).default;
  const { cols, rows, qrSize } = LAYOUT[perPage];
  const { w: sW, h: sH } = getStickerDims(perPage);

  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });

  for (let i = 0; i < ids.length; i++) {
    const tabId = ids[i];
    const pageIndex = Math.floor(i / perPage);
    const slotIndex = i % perPage;

    // New page if needed
    if (slotIndex === 0 && i > 0) doc.addPage();

    const col = slotIndex % cols;
    const row = Math.floor(slotIndex / cols);

    const x = MARGIN + col * (sW + GAP);
    const y = MARGIN + row * (sH + GAP);

    // Draw sticker border
    doc.setDrawColor(200, 210, 230);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, sW, sH, 2, 2, "S");

    // Generate QR code as PNG data URL
    const qrDataUrl = await QRCode.toDataURL(tabId, {
      width: 200,
      margin: 1,
      color: { dark: "#18284a", light: "#ffffff" },
    });

    // Center QR code in sticker
    const qrX = x + (sW - qrSize) / 2;
    const qrY = y + (sH - qrSize - 8) / 2; // leave room for text
    doc.addImage(qrDataUrl, "PNG", qrX, qrY, qrSize, qrSize);

    // Draw ID text below QR
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(24, 40, 74); // navy
    doc.text(tabId, x + sW / 2, qrY + qrSize + 5, { align: "center" });

    // Tiny page number top-right of sticker (for debug)
    if (i === pageIndex * perPage) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(150, 160, 180);
      doc.text(`Page ${pageIndex + 1}`, A4.w - MARGIN, MARGIN - 2, { align: "right" });
    }
  }

  return doc;
}

export default function QrSheetsContent() {
  const searchParams = useSearchParams();
  const [devices, setDevices] = useState<Device[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [perPage, setPerPage] = useState<10 | 15>(10);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  // Pre-select IDs from query params (coming from admin generate)
  useEffect(() => {
    const ids = searchParams.get("ids");
    if (ids) {
      setSelected(new Set(ids.split(",").filter(Boolean)));
    }
  }, [searchParams]);

  const fetchDevices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/devices");
      const data = await res.json();
      setDevices(data.devices);
    } catch {
      toast.error("Erreur lors du chargement des appareils");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  function toggleSelect(tabId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(tabId) ? next.delete(tabId) : next.add(tabId);
      return next;
    });
  }

  function selectAll() {
    setSelected(new Set(devices.map((d) => d.tabId)));
  }

  function clearAll() {
    setSelected(new Set());
  }

  async function handleGenerate() {
    if (selected.size === 0) {
      toast.error("Sélectionnez au moins un ID");
      return;
    }
    setGenerating(true);
    try {
      const ids = [...selected].sort();
      const doc = await generatePDF(ids, perPage);
      const pageCount = Math.ceil(ids.length / perPage);
      const { w: sW, h: sH } = getStickerDims(perPage);

      // Info in first page footer
      doc.setPage(1);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(150, 160, 180);
      doc.text(
        `TabInspect • ${ids.length} étiquettes • ${pageCount} page(s) • format: ${sW.toFixed(1)}mm × ${sH.toFixed(1)}mm par sticker`,
        A4.w / 2,
        A4.h - 4,
        { align: "center" }
      );

      doc.save(`TabInspect-QR-${new Date().toISOString().slice(0, 10)}.pdf`);
      toast.success("PDF généré !");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur génération PDF");
    } finally {
      setGenerating(false);
    }
  }

  const { w: sW, h: sH } = getStickerDims(perPage);
  const { cols, rows } = LAYOUT[perPage];

  return (
    <div className="min-h-screen pb-28" style={{ background: "var(--surface)" }}>
      <Toaster position="top-center" />

      {/* Header */}
      <header className="px-6 pt-10 pb-6 no-print" style={{ background: "var(--navy)" }}>
        <div className="max-w-2xl mx-auto">
          <Link href="/admin" className="flex items-center gap-2 mb-4 opacity-70 hover:opacity-100 transition-opacity">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm text-white">Administration</span>
          </Link>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-space-grotesk)" }}>
            Feuilles QR A4
          </h1>
          <p className="text-sm mt-1" style={{ color: "oklch(80% 0.04 252)" }}>
            Stickers imprimables à coller sur les tablettes
          </p>
        </div>
      </header>

      <main className="px-4 pt-6 max-w-2xl mx-auto space-y-5 no-print">
        {/* Dimensions info card */}
        <section className="rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <h2 className="text-base font-bold mb-3" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
            Dimensions calculées
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {([10, 15] as const).map((n) => {
              const { w, h } = getStickerDims(n);
              const { cols: c, rows: r, qrSize: q } = LAYOUT[n];
              return (
                <div
                  key={n}
                  className="rounded-xl p-3 text-xs space-y-1"
                  style={{
                    background: perPage === n ? "oklch(22% 0.08 252 / 0.08)" : "oklch(94% 0.02 252)",
                    border: `1.5px solid ${perPage === n ? "var(--navy)" : "transparent"}`,
                  }}
                >
                  <p className="font-bold text-sm" style={{ color: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}>
                    {n} / feuille
                  </p>
                  <p style={{ color: "var(--text-muted)" }}>{c} col. × {r} rangées</p>
                  <p style={{ color: "var(--text-muted)" }}>Sticker : {w.toFixed(1)} × {h.toFixed(1)} mm</p>
                  <p style={{ color: "var(--text-muted)" }}>QR : {q} mm</p>
                </div>
              );
            })}
          </div>

          <div className="flex gap-2 mt-4">
            {([10, 15] as const).map((n) => (
              <button
                key={n}
                onClick={() => setPerPage(n)}
                className="flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all"
                style={{
                  background: perPage === n ? "var(--navy)" : "oklch(93% 0.03 252)",
                  color: perPage === n ? "#fff" : "var(--navy)",
                  fontFamily: "var(--font-space-grotesk)",
                }}
              >
                {n} par feuille
              </button>
            ))}
          </div>
        </section>

        {/* ID selection */}
        <section className="rounded-2xl p-5 shadow-sm" style={{ background: "var(--surface-card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold" style={{ fontFamily: "var(--font-space-grotesk)", color: "var(--navy)" }}>
              Sélection des IDs ({selected.size}/{devices.length})
            </h2>
            <div className="flex gap-2">
              <button onClick={selectAll} className="text-xs font-medium px-2 py-1 rounded-lg" style={{ color: "var(--navy)", background: "oklch(93% 0.04 252)" }}>
                Tout
              </button>
              <button onClick={clearAll} className="text-xs font-medium px-2 py-1 rounded-lg" style={{ color: "var(--text-muted)", background: "oklch(93% 0.02 252)" }}>
                Aucun
              </button>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-center py-4" style={{ color: "var(--text-muted)" }}>Chargement…</p>
          ) : devices.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: "var(--text-muted)" }}>
              Aucun ID trouvé.{" "}
              <Link href="/admin" className="underline" style={{ color: "var(--navy)" }}>Générez-en d&apos;abord.</Link>
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
              {devices.map((d) => {
                const isSelected = selected.has(d.tabId);
                return (
                  <button
                    key={d._id}
                    onClick={() => toggleSelect(d.tabId)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-left transition-all"
                    style={{
                      background: isSelected ? "oklch(22% 0.08 252 / 0.1)" : "oklch(94% 0.02 252)",
                      border: `1.5px solid ${isSelected ? "var(--navy)" : "transparent"}`,
                    }}
                  >
                    <span
                      className="w-4 h-4 rounded shrink-0 flex items-center justify-center"
                      style={{
                        background: isSelected ? "var(--navy)" : "oklch(88% 0.02 252)",
                        border: isSelected ? "none" : "1.5px solid oklch(70% 0.04 252)",
                      }}
                    >
                      {isSelected && (
                        <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span className="font-mono text-xs font-semibold truncate" style={{ color: "var(--navy)" }}>
                      {d.tabId}
                    </span>
                    {d.isEnrolled && (
                      <span className="shrink-0 w-1.5 h-1.5 rounded-full" style={{ background: "var(--ok)" }} />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Generate PDF */}
        {selected.size > 0 && (
          <div className="rounded-2xl p-4 text-sm" style={{ background: "oklch(93% 0.04 252)" }}>
            <p style={{ color: "var(--navy)" }}>
              <strong>{selected.size}</strong> étiquettes → <strong>{Math.ceil(selected.size / perPage)}</strong> feuille(s) A4 ({cols} × {rows}, stickers {sW.toFixed(1)} × {sH.toFixed(1)} mm)
            </p>
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={generating || selected.size === 0}
          className="w-full rounded-xl py-4 font-bold text-white text-base transition-all active:scale-[0.98] disabled:opacity-50 tap-target"
          style={{ background: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}
        >
          {generating
            ? "Génération du PDF…"
            : `Télécharger PDF (${selected.size} étiquette${selected.size > 1 ? "s" : ""})`}
        </button>
      </main>

      <NavBar />
    </div>
  );
}
