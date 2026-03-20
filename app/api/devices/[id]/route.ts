import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Device from "@/lib/models/device";
import Inspection from "@/lib/models/inspection";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const device = await Device.findOne({ tabId: id });
    if (!device) {
      return NextResponse.json({ error: "Appareil introuvable" }, { status: 404 });
    }
    const inspections = await Inspection.find({ deviceTabId: id }).sort({
      inspectedAt: -1,
    });
    return NextResponse.json({ device, inspections });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    const allowed = ["ownerName", "ownerEmail", "ownerClass", "isEnrolled"];
    const update: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) update[key] = body[key];
    }

    if (body.isEnrolled === true && !update.enrolledAt) {
      update.enrolledAt = new Date();
    }

    const device = await Device.findOneAndUpdate(
      { tabId: id },
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!device) {
      return NextResponse.json({ error: "Appareil introuvable" }, { status: 404 });
    }
    return NextResponse.json({ device });
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour" },
      { status: 500 }
    );
  }
}
