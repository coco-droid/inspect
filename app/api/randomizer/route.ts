import { NextRequest, NextResponse } from "next/server";
import { getDevices, countAllInspections } from "@/lib/localdb";

/**
 * Weighted random selection of enrolled devices to inspect.
 *
 * Weight formula: w = 1 / (inspectionCount + 1)
 * This means devices with 0 inspections get weight 1.0,
 * devices with 1 inspection get 0.5, 2 → 0.33, etc.
 * No device ever reaches weight 0, so all devices can eventually be selected.
 */
function weightedSample<T>(items: T[], weights: number[], n: number): T[] {
  const result: T[] = [];
  const remaining = [...items];
  const remainingWeights = [...weights];

  while (result.length < n && remaining.length > 0) {
    const totalWeight = remainingWeights.reduce((a, b) => a + b, 0);
    let r = Math.random() * totalWeight;
    let idx = 0;
    while (idx < remainingWeights.length - 1) {
      r -= remainingWeights[idx];
      if (r <= 0) break;
      idx++;
    }
    result.push(remaining[idx]);
    remaining.splice(idx, 1);
    remainingWeights.splice(idx, 1);
  }

  return result;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const count = Math.min(Math.max(Number(searchParams.get("count")) || 5, 1), 200);

    const allDevices = getDevices({ isEnrolled: true });
    if (allDevices.length === 0) {
      return NextResponse.json({ devices: [], total: 0 });
    }

    const inspCounts = countAllInspections();

    const weights = allDevices.map((d) => {
      const c = inspCounts[d.tabId] ?? 0;
      return 1 / (c + 1);
    });

    const selected = weightedSample(allDevices, weights, Math.min(count, allDevices.length));

    // Attach inspection count to each selected device
    const devices = selected.map((d) => ({
      ...d,
      inspectionCount: inspCounts[d.tabId] ?? 0,
    }));

    return NextResponse.json({ devices, total: allDevices.length });
  } catch (err) {
    console.error("GET /api/randomizer error:", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
