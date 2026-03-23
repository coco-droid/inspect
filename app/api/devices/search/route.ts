import { NextRequest, NextResponse } from "next/server";
import { searchDevices } from "@/lib/localdb";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") ?? "";
    if (!query.trim()) {
      return NextResponse.json({ devices: [] });
    }
    const devices = searchDevices(query);
    return NextResponse.json({ devices });
  } catch (err) {
    console.error("GET /api/devices/search error:", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
