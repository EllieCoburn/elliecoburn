"use client";

import { useEffect, useState } from "react";
import { clock, sunsetFor, todayInSD } from "@/lib/sun";

/** Today's San Diego sunset, worked out in the browser so a cached page is never stale. */
function useSunset() {
  const [t, setT] = useState<{ sunset: string; passed: boolean } | null>(null);
  useEffect(() => {
    const now = new Date();
    const s = sunsetFor(todayInSD(now));
    setT({ sunset: clock(s), passed: now > s });
  }, []);
  return t;
}

export function FooterSunset() {
  const t = useSunset();
  if (!t) return <>Most sessions begin an hour before sunset.</>;
  const at = <em className="num">{t.sunset.replace(/ (am|pm)$/, "")}</em>;
  return t.passed ? <>The sun set at {at} tonight.</> : <>Tonight the light goes at {at}.</>;
}

export function HeroSunset() {
  const t = useSunset();
  if (!t) return <>Outdoor sessions start about an hour before sunset.</>;
  return (
    <>
      {t.passed ? "Sunset today was" : "Sunset today is"} at <span className="num">{t.sunset}</span>. Outdoor sessions
      start about an hour and a quarter before.
    </>
  );
}
