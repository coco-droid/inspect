"use client";
import { useEffect, useRef, useState } from "react";

interface Props {
  onScan: (value: string) => void;
  onError?: (err: string) => void;
}

export default function QrScanner({ onScan, onError }: Props) {
  const id = "qr-scanner-region";
  const scannerRef = useRef<unknown>(null);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let scanner: {
      start: (
        cameras: { facingMode: string },
        config: object,
        success: (v: string) => void,
        failure: (e: string) => void
      ) => Promise<void>;
      stop: () => Promise<void>;
    } | null = null;

    async function startScanner() {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        scanner = new Html5Qrcode(id) as unknown as typeof scanner;
        scannerRef.current = scanner;

        await scanner!.start(
          { facingMode: "environment" },
          { fps: 15, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            onScan(decodedText);
          },
          () => {
            // silent: scanning in progress
          }
        );
        setStarted(true);
      } catch (err) {
        const msg =
          typeof err === "string"
            ? err
            : "Impossible d'accéder à la caméra. Vérifiez les permissions.";
        setError(msg);
        onError?.(msg);
      }
    }

    startScanner();

    return () => {
      scanner?.stop().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      {error ? (
        <div
          className="w-full rounded-2xl p-6 text-center text-sm"
          style={{ background: "oklch(93% 0.08 25)", color: "var(--danger)" }}
        >
          <p className="font-semibold mb-1">Erreur caméra</p>
          <p>{error}</p>
        </div>
      ) : (
        <>
          <div
            id={id}
            className="w-full max-w-xs rounded-2xl overflow-hidden shadow-lg"
            style={{ minHeight: 280 }}
          />
          {!started && (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Démarrage de la caméra…
            </p>
          )}
          {started && (
            <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              Pointez la caméra vers le QR code
            </p>
          )}
        </>
      )}
    </div>
  );
}
