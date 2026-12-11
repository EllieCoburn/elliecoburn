import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap" style={{ paddingBlock: "clamp(4rem, 10vw, 9rem)", display: "grid", gap: "1.5rem" }}>
      <h1 className="display">This page has gone.</h1>
      <p className="lede">The site has moved house. Most old links lead somewhere useful.</p>
      <p>
        <Link href="/" className="go">
          Back to the start
        </Link>
      </p>
    </div>
  );
}
