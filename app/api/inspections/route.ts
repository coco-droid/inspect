import { NextRequest, NextResponse } from "next/server";
import { getInspections, createInspection, getDevice } from "@/lib/localdb";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const deviceTabId = searchParams.get("deviceTabId") ?? undefined;
    const inspections = getInspections(deviceTabId ? { deviceTabId } : undefined);
    return NextResponse.json({ inspections });
  } catch (err) {
    console.error("GET /api/inspections error:", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { deviceTabId } = body;
    if (!deviceTabId) {
      return NextResponse.json({ error: "deviceTabId est requis" }, { status: 400 });
    }
    const device = getDevice(deviceTabId);
    if (!device) {
      return NextResponse.json({ error: "Appareil introuvable" }, { status: 404 });
    }
    const inspection = createInspection(body);
    return NextResponse.json({ inspection }, { status: 201 });
  } catch (err) {
    console.error("POST /api/inspections error:", err);
    return NextResponse.json(
      { error: "Erreur lors de la création de l'inspection" },
      { status: 500 }
    );
  }
}
