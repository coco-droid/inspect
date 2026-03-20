import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Inspection from "@/lib/models/inspection";
import Device from "@/lib/models/device";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const deviceTabId = searchParams.get("deviceTabId");
    const query = deviceTabId ? { deviceTabId } : {};
    const inspections = await Inspection.find(query).sort({ inspectedAt: -1 });
    return NextResponse.json({ inspections });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const { deviceTabId } = body;
    if (!deviceTabId) {
      return NextResponse.json(
        { error: "deviceTabId est requis" },
        { status: 400 }
      );
    }

    const device = await Device.findOne({ tabId: deviceTabId });
    if (!device) {
      return NextResponse.json(
        { error: "Appareil introuvable" },
        { status: 404 }
      );
    }

    const inspection = await Inspection.create(body);
    return NextResponse.json({ inspection }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de la création de l'inspection" },
      { status: 500 }
    );
  }
}
