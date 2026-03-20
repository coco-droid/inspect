"use client";
import dynamic from "next/dynamic";

const QrSheetsContent = dynamic(
  () => import("./QrSheetsContent"),
  { ssr: false, loading: () => <p className="p-6 text-center">Chargement…</p> }
);

export default function QrSheetsPage() {
  return <QrSheetsContent />;
}
