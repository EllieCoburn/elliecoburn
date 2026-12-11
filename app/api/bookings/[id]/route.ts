import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Releases an unpaid hold when someone backs out of checkout. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await store().get(id);
  if (b && b.status === "held") await store().update(id, { status: "cancelled" });
  return NextResponse.json({ ok: true });
}
