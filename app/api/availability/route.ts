import { NextRequest, NextResponse } from "next/server";
import { offeringById } from "@/lib/content";
import { openDays, openDueMonths } from "@/lib/availability";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("offering") ?? "";
  const month = req.nextUrl.searchParams.get("month") ?? "";
  const o = offeringById(id);
  if (!o) return NextResponse.json({ error: "Unknown session type" }, { status: 400 });

  if (o.mode === "due-date") return NextResponse.json({ months: await openDueMonths() });
  if (!/^\d{4}-\d{2}$/.test(month)) return NextResponse.json({ error: "month must be YYYY-MM" }, { status: 400 });
  return NextResponse.json({ days: await openDays(id, month) });
}
