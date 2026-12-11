import Link from "next/link";
import { SunMark } from "./Logo";
import { FooterSunset } from "./Sunset";
import { site } from "@/lib/content";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="wrap grid">
        <div className="closing">
          <p className="h2">
            <FooterSunset />
          </p>
          <p>
            <Link href="/book" className="go">
              Find an evening that works
            </Link>
          </p>
        </div>
        <SunMark className="mark" />
      </div>

      <div className="wrap grid cols small">
        <div>
          <h2>Ellie Coburn Photography</h2>
          <p>
            San Diego, California.
            <br />
            Photographing births, families and weddings since {site.since}.
          </p>
        </div>
        <div>
          <h2>Look around</h2>
          <ul role="list">
            <li><Link href="/stories">Stories</Link></li>
            <li><Link href="/births">Birth photography</Link></li>
            <li><Link href="/weddings">Weddings</Link></li>
            <li><Link href="/collections">Collections &amp; pricing</Link></li>
          </ul>
        </div>
        <div>
          <h2>Already a client</h2>
          <ul role="list">
            <li><Link href="/book">Book another session</Link></li>
            <li><Link href="/client-lounge">Client lounge</Link></li>
            <li><Link href="/about">About Ellie</Link></li>
          </ul>
        </div>
        <div>
          <h2>Elsewhere</h2>
          <ul role="list">
            <li><a href={site.instagram}>Instagram</a></li>
            <li><a href={site.facebook}>Facebook</a></li>
            <li><a href={site.pinterest}>Pinterest</a></li>
          </ul>
        </div>
      </div>

      <div className="wrap legal small">
        <p>© {site.since}–{year} Ellie Coburn Photography</p>
        <p>Every photograph on this site is Ellie’s.</p>
      </div>
    </footer>
  );
}
