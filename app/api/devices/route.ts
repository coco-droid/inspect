import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Device from "@/lib/models/device";
import { customAlphabet } from "nanoid";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const generateSuffix = customAlphabet(alphabet, 6);

function generateTabId(): string {
  return `TAB-${generateSuffix()}`;
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const enrolled = searchParams.get("enrolled");
    const query =
      enrolled === "true"
        ? { isEnrolled: true }
        : enrolled === "false"
          ? { isEnrolled: false }
          : {};
    const devices = await Device.find(query).sort({ createdAt: -1 });
    return NextResponse.json({ devices });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const count: number = Math.min(Math.max(Number(body.count) || 1, 1), 100);

    const newDevices = [];
    let attempts = 0;

    while (newDevices.length < count && attempts < count * 5) {
      attempts++;
      const tabId = generateTabId();
      const exists = await Device.exists({ tabId });
      if (!exists) {
        newDevices.push({ tabId });
      }
    }

    const created = await Device.insertMany(newDevices);
    return NextResponse.json({ devices: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de la création des IDs" },
      { status: 500 }
    );
  }
}
