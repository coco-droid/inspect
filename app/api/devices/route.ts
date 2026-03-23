import { NextRequest, NextResponse } from "next/server";
import { getDevices, createDevices } from "@/lib/localdb";
import { customAlphabet } from "nanoid";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const generateSuffix = customAlphabet(alphabet, 6);

function generateTabId(): string {
  return `TAB-${generateSuffix()}`;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const enrolled = searchParams.get("enrolled");
    const filter =
      enrolled === "true"
        ? { isEnrolled: true }
        : enrolled === "false"
          ? { isEnrolled: false }
          : undefined;
    const devices = getDevices(filter);
    return NextResponse.json({ devices });
  } catch (err) {
    console.error("GET /api/devices error:", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const count: number = Math.min(Math.max(Number(body.count) || 1, 1), 100);

    const existing = new Set(getDevices().map((d) => d.tabId));
    const tabIds: string[] = [];
    let attempts = 0;
    while (tabIds.length < count && attempts < count * 5) {
      attempts++;
      const id = generateTabId();
      if (!existing.has(id) && !tabIds.includes(id)) tabIds.push(id);
    }

    const created = createDevices(tabIds);
    return NextResponse.json({ devices: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/devices error:", err);
    return NextResponse.json(
      { error: "Erreur lors de la création des IDs" },
      { status: 500 }
    );
  }
}
