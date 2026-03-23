/**
 * Local Excel database — replaces MongoDB.
 * Data is persisted in data/inspect.xlsx (auto-created on first use).
 *
 * Two sheets:
 *  "Appareils"   — device records (one row per device)
 *  "Inspections" — inspection records (flat/denormalised columns)
 */

import * as XLSX from "xlsx";
import path from "path";
import fs from "fs";
import { customAlphabet } from "nanoid";

const genId = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 16);

const DATA_DIR = path.join(process.cwd(), "data");
const FILE_PATH = path.join(DATA_DIR, "inspect.xlsx");

// ─── Plain types ──────────────────────────────────────────────────────────────

export type ComponentState = "bon" | "endommagé" | "absent";
export type OverallState = "bon" | "moyen" | "mauvais";

export interface DeviceRow {
  _id: string;
  tabId: string;
  isEnrolled: boolean;
  ownerName: string;
  ownerEmail: string;
  ownerClass: string;
  ownerPhone: string;
  imei: string;
  enrolledAt: string; // ISO string or ""
  createdAt: string;  // ISO string
}

/** Flat row as stored in the Excel Inspections sheet */
export interface InspectionRow {
  _id: string;
  deviceTabId: string;
  inspectorName: string;
  inspectedAt: string;
  screen_state: string;
  screen_notes: string;
  usbPort_state: string;
  usbPort_notes: string;
  buttons_state: string;
  buttons_notes: string;
  battery_level: string;
  battery_state: string;
  battery_notes: string;
  casing_state: string;
  casing_notes: string;
  charger_present: boolean;
  charger_state: string;
  charger_notes: string;
  pouch_present: boolean;
  pouch_state: string;
  pouch_notes: string;
  overallState: string;
  globalNotes: string;
  images: string; // JSON-encoded string[]
  createdAt: string;
}

/** Nested shape returned to the frontend (mirrors former IInspection) */
export interface NestedInspection {
  _id: string;
  deviceTabId: string;
  inspectorName: string;
  inspectedAt: Date;
  screen: { state: ComponentState; notes: string };
  usbPort: { state: ComponentState; notes: string };
  buttons: { state: ComponentState; notes: string };
  battery: { level: string; state: ComponentState; notes: string };
  casing: { state: ComponentState; notes: string };
  charger: { present: boolean; state: ComponentState; notes: string };
  pouch: { present: boolean; state: ComponentState; notes: string };
  overallState: OverallState;
  globalNotes: string;
  images: string[];
  createdAt: Date;
}

// ─── Workbook helpers ─────────────────────────────────────────────────────────

// In-memory cache — avoids re-reading the xlsx file on every request.
// The cache is invalidated automatically when the file mtime changes.
let _cachedWb: XLSX.WorkBook | null = null;
let _cachedMtime = 0;

const DEVICE_COLS: (keyof DeviceRow)[] = [
  "_id", "tabId", "isEnrolled", "ownerName", "ownerEmail",
  "ownerClass", "ownerPhone", "imei", "enrolledAt", "createdAt",
];

const INSPECTION_COLS: (keyof InspectionRow)[] = [
  "_id", "deviceTabId", "inspectorName", "inspectedAt",
  "screen_state", "screen_notes",
  "usbPort_state", "usbPort_notes",
  "buttons_state", "buttons_notes",
  "battery_level", "battery_state", "battery_notes",
  "casing_state", "casing_notes",
  "charger_present", "charger_state", "charger_notes",
  "pouch_present", "pouch_state", "pouch_notes",
  "overallState", "globalNotes", "images", "createdAt",
];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function createEmptyWorkbook(): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([DEVICE_COLS]), "Appareils");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([INSPECTION_COLS]), "Inspections");
  return wb;
}

function getWorkbook(): XLSX.WorkBook {
  ensureDataDir();
  if (!fs.existsSync(FILE_PATH)) {
    const wb = createEmptyWorkbook();
    XLSX.writeFile(wb, FILE_PATH);
    _cachedWb = wb;
    _cachedMtime = fs.statSync(FILE_PATH).mtimeMs;
    return wb;
  }
  const mtime = fs.statSync(FILE_PATH).mtimeMs;
  if (_cachedWb && mtime === _cachedMtime) return _cachedWb;
  _cachedWb = XLSX.readFile(FILE_PATH);
  _cachedMtime = mtime;
  return _cachedWb;
}

function saveWorkbook(wb: XLSX.WorkBook): void {
  ensureDataDir();
  XLSX.writeFile(wb, FILE_PATH);
  _cachedWb = wb;
  _cachedMtime = fs.statSync(FILE_PATH).mtimeMs;
}

function readSheet<T>(wb: XLSX.WorkBook, name: string): T[] {
  const ws = wb.Sheets[name];
  if (!ws) return [];
  return XLSX.utils.sheet_to_json<T>(ws, { defval: "" });
}

function writeSheet<T extends object>(wb: XLSX.WorkBook, name: string, rows: T[], header: string[]): void {
  const ws = rows.length > 0
    ? XLSX.utils.json_to_sheet(rows, { header })
    : XLSX.utils.aoa_to_sheet([header]);
  wb.Sheets[name] = ws;
}

// ─── Conversion helpers ───────────────────────────────────────────────────────

export function rowToNested(row: InspectionRow): NestedInspection {
  return {
    _id: String(row._id),
    deviceTabId: String(row.deviceTabId),
    inspectorName: String(row.inspectorName),
    inspectedAt: new Date(row.inspectedAt),
    screen: { state: (row.screen_state || "bon") as ComponentState, notes: String(row.screen_notes) },
    usbPort: { state: (row.usbPort_state || "bon") as ComponentState, notes: String(row.usbPort_notes) },
    buttons: { state: (row.buttons_state || "bon") as ComponentState, notes: String(row.buttons_notes) },
    battery: { level: String(row.battery_level || "inconnu"), state: (row.battery_state || "bon") as ComponentState, notes: String(row.battery_notes) },
    casing: { state: (row.casing_state || "bon") as ComponentState, notes: String(row.casing_notes) },
    charger: { present: row.charger_present === true || row.charger_present as unknown === "TRUE", state: (row.charger_state || "bon") as ComponentState, notes: String(row.charger_notes) },
    pouch: { present: row.pouch_present === true || row.pouch_present as unknown === "TRUE", state: (row.pouch_state || "bon") as ComponentState, notes: String(row.pouch_notes) },
    overallState: (row.overallState || "bon") as OverallState,
    globalNotes: String(row.globalNotes),
    images: (() => { try { return JSON.parse(row.images || "[]"); } catch { return []; } })(),
    createdAt: new Date(row.createdAt),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function nestedToRow(data: Record<string, any>): Omit<InspectionRow, "_id" | "createdAt"> {
  return {
    deviceTabId: data.deviceTabId ?? "",
    inspectorName: data.inspectorName ?? "",
    inspectedAt: data.inspectedAt ?? new Date().toISOString(),
    screen_state: data.screen?.state ?? "bon",
    screen_notes: data.screen?.notes ?? "",
    usbPort_state: data.usbPort?.state ?? "bon",
    usbPort_notes: data.usbPort?.notes ?? "",
    buttons_state: data.buttons?.state ?? "bon",
    buttons_notes: data.buttons?.notes ?? "",
    battery_level: data.battery?.level ?? "inconnu",
    battery_state: data.battery?.state ?? "bon",
    battery_notes: data.battery?.notes ?? "",
    casing_state: data.casing?.state ?? "bon",
    casing_notes: data.casing?.notes ?? "",
    charger_present: Boolean(data.charger?.present ?? true),
    charger_state: data.charger?.state ?? "bon",
    charger_notes: data.charger?.notes ?? "",
    pouch_present: Boolean(data.pouch?.present ?? true),
    pouch_state: data.pouch?.state ?? "bon",
    pouch_notes: data.pouch?.notes ?? "",
    overallState: data.overallState ?? "bon",
    globalNotes: data.globalNotes ?? "",
    images: JSON.stringify(Array.isArray(data.images) ? data.images : []),
  };
}

// ─── Device CRUD ──────────────────────────────────────────────────────────────

export function getDevices(filter?: { isEnrolled?: boolean }): DeviceRow[] {
  const wb = getWorkbook();
  let rows = readSheet<DeviceRow>(wb, "Appareils");
  if (filter?.isEnrolled !== undefined) {
    const want = filter.isEnrolled;
    rows = rows.filter((r) => (r.isEnrolled === true || r.isEnrolled as unknown === "TRUE") === want);
  }
  return rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getDevice(tabId: string): DeviceRow | null {
  const wb = getWorkbook();
  return readSheet<DeviceRow>(wb, "Appareils").find((r) => r.tabId === tabId) ?? null;
}

export function createDevices(tabIds: string[]): DeviceRow[] {
  const wb = getWorkbook();
  const rows = readSheet<DeviceRow>(wb, "Appareils");
  const existing = new Set(rows.map((r) => r.tabId));
  const now = new Date().toISOString();
  const newDevices: DeviceRow[] = tabIds
    .filter((id) => !existing.has(id))
    .map((tabId) => ({
      _id: genId(),
      tabId,
      isEnrolled: false,
      ownerName: "",
      ownerEmail: "",
      ownerClass: "",
      ownerPhone: "",
      imei: "",
      enrolledAt: "",
      createdAt: now,
    }));
  if (newDevices.length === 0) return [];
  writeSheet(wb, "Appareils", [...rows, ...newDevices], DEVICE_COLS as string[]);
  saveWorkbook(wb);
  return newDevices;
}

export function updateDevice(tabId: string, patch: Partial<DeviceRow>): DeviceRow | null {
  const wb = getWorkbook();
  const rows = readSheet<DeviceRow>(wb, "Appareils");
  const idx = rows.findIndex((r) => r.tabId === tabId);
  if (idx === -1) return null;
  rows[idx] = { ...rows[idx], ...patch };
  writeSheet(wb, "Appareils", rows, DEVICE_COLS as string[]);
  saveWorkbook(wb);
  return rows[idx];
}

// ─── Inspection CRUD ──────────────────────────────────────────────────────────

export function getInspections(filter?: { deviceTabId?: string }): NestedInspection[] {
  const wb = getWorkbook();
  let rows = readSheet<InspectionRow>(wb, "Inspections");
  if (filter?.deviceTabId) {
    rows = rows.filter((r) => r.deviceTabId === filter.deviceTabId);
  }
  return rows
    .sort((a, b) => new Date(b.inspectedAt).getTime() - new Date(a.inspectedAt).getTime())
    .map(rowToNested);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createInspection(data: Record<string, any>): NestedInspection {
  const wb = getWorkbook();
  const rows = readSheet<InspectionRow>(wb, "Inspections");
  const flatData = nestedToRow(data);
  const row: InspectionRow = {
    _id: genId(),
    createdAt: new Date().toISOString(),
    ...flatData,
  };
  rows.push(row);
  writeSheet(wb, "Inspections", rows, INSPECTION_COLS as string[]);
  saveWorkbook(wb);
  return rowToNested(row);
}

export function countInspections(tabIds: string[]): Record<string, number> {
  const wb = getWorkbook();
  const rows = readSheet<InspectionRow>(wb, "Inspections");
  const map: Record<string, number> = {};
  for (const r of rows) {
    if (tabIds.includes(r.deviceTabId)) {
      map[r.deviceTabId] = (map[r.deviceTabId] ?? 0) + 1;
    }
  }
  return map;
}

export function countAllInspections(): Record<string, number> {
  const wb = getWorkbook();
  const rows = readSheet<InspectionRow>(wb, "Inspections");
  const map: Record<string, number> = {};
  for (const r of rows) {
    map[r.deviceTabId] = (map[r.deviceTabId] ?? 0) + 1;
  }
  return map;
}

export function searchDevices(query: string): DeviceRow[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const wb = getWorkbook();
  const rows = readSheet<DeviceRow>(wb, "Appareils");
  return rows.filter((r) =>
    r.ownerName?.toLowerCase().includes(q) ||
    r.ownerEmail?.toLowerCase().includes(q) ||
    r.imei?.toLowerCase().includes(q)
  );
}
