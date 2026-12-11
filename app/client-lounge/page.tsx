import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Client lounge" };

export default function ClientLounge() {
  return (
    <div className="wrap" style={{ paddingBlock: "clamp(3rem, 8vw, 7rem)", display: "grid", gap: "2rem", maxWidth: "52rem" }}>
      <h1 className="h2">Client lounge</h1>
      <div className="prose">
        <p>
          Your gallery lives at the private link Ellie emailed when it was delivered.
        </p>
        <p>Can&rsquo;t find it? Reply to any email from Ellie and she&rsquo;ll send the link again.</p>
      </div>
      <p>
        <Link href="/book" className="go">
          Book your next session
        </Link>
      </p>
    </div>
  );
}
