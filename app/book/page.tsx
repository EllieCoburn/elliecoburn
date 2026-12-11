import type { Metadata } from "next";
import { BookingFlow } from "@/components/BookingFlow";
import { families, offerings } from "@/lib/content";
import { todayInSD } from "@/lib/sun";

export const metadata: Metadata = {
  title: "Book a session",
  description:
    "See Ellie's real availability and book online. Outdoor sessions are timed to that evening's sunset, births by due month, weddings by date.",
};

export const dynamic = "force-dynamic";

export default async function Book({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  return (
    <BookingFlow
      families={families}
      offerings={offerings}
      initial={{ session: one("session"), date: one("date"), released: one("released") }}
      today={todayInSD()}
      payments={Boolean(process.env.STRIPE_SECRET_KEY)}
    />
  );
}
