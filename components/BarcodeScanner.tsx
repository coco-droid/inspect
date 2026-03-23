"use client";
import { useEffect, useRef, useState } from "react";

interface Props {
  onScan: (value: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScan, onClose }: Props) {
  const id = "barcode-scanner-region";
  const scannerRef = useRef<unknown>(null);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string>("");
  const scannedRef = useRef(false);

  useEffect(() => {
    let scanner: { stop: () => Promise<void> } | null = null;

    async function startScanner() {
      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
        const instance = new Html5Qrcode(id, {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
          ],
          verbose: false,
        });
        scanner = instance;
        scannerRef.current = instance;

        await instance.start(
          { facingMode: "environment" },
          {
            fps: 15,
            qrbox: (viewfinderWidth: number) => ({
              width: Math.min(viewfinderWidth - 16, 380),
              height: 72,
            }),
          },
          (decodedText: string) => {
            if (scannedRef.current) return;
            scannedRef.current = true;
            onScan(decodedText);
          },
          () => {}
        );
        setStarted(true);
      } catch (err) {
        const msg =
          typeof err === "string"
            ? err
            : "Impossible d'accéder à la caméra. Vérifiez les permissions.";
        setError(msg);
      }
    }

    startScanner();

    return () => {
      scanner?.stop().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ background: "oklch(93% 0.04 252)" }}
      >
        <div className="flex items-center gap-2">
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="var(--navy)" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h1M4 10h1M4 14h1M4 18h1M8 4v16M16 4v16M20 6h-1M20 10h-1M20 14h-1M20 18h-1" />
          </svg>
          <span className="text-sm font-semibold" style={{ color: "var(--navy)", fontFamily: "var(--font-space-grotesk)" }}>
            Scanner le code-barres IMEI
          </span>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
          style={{ background: "oklch(85% 0.04 252)", color: "var(--navy)" }}
          aria-label="Fermer"
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Scanner area */}
      {error ? (
        <div className="p-5 text-sm text-center" style={{ color: "var(--danger)", background: "oklch(97% 0.02 25)" }}>
          <p className="font-semibold mb-1">Erreur caméra</p>
          <p>{error}</p>
        </div>
      ) : (
        <div className="p-3 flex flex-col items-center gap-2" style={{ background: "var(--surface-card)" }}>
          <div className="relative w-full">
            <div
              id={id}
              className="w-full rounded-xl overflow-hidden"
              style={{ minHeight: 200 }}
            />
            {started && (
              <div
                className="absolute inset-0 pointer-events-none rounded-xl overflow-hidden"
                aria-hidden="true"
              >
                <div style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  width: "calc(100% - 16px)",
                  height: "2px",
                  background: "var(--amber)",
                  boxShadow: "0 0 8px 2px var(--amber)",
                  animation: "barcode-scan 1.6s ease-in-out infinite",
                }} />
              </div>
            )}
          </div>
          <p className="text-xs text-center pb-1" style={{ color: "var(--text-muted)" }}>
            {started
              ? "Alignez le code-barres IMEI dans le cadre horizontal"
              : "Démarrage de la caméra…"}
          </p>
        </div>
      )}
    </div>
  );
}
