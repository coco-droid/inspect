import { NextRequest, NextResponse } from "next/server";
import { getDevice, updateDevice, getInspections } from "@/lib/localdb";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const device = getDevice(id);
    if (!device) {
      return NextResponse.json({ error: "Appareil introuvable" }, { status: 404 });
    }
    const inspections = getInspections({ deviceTabId: id });
    return NextResponse.json({ device, inspections });
  } catch (err) {
    console.error("GET /api/devices/[id] error:", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const allowed = ["ownerName", "ownerEmail", "ownerClass", "ownerPhone", "imei", "isEnrolled"] as const;
    const patch: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) patch[key] = body[key];
    }
    if (body.isEnrolled === true && !patch.enrolledAt) {
      patch.enrolledAt = new Date().toISOString();
    }

    const device = updateDevice(id, patch);
    if (!device) {
      return NextResponse.json({ error: "Appareil introuvable" }, { status: 404 });
    }
    return NextResponse.json({ device });
  } catch (err) {
    console.error("PUT /api/devices/[id] error:", err);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour" },
      { status: 500 }
    );
  }
}
