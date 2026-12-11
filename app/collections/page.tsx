import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { aLaCarte, families, offerings, usd } from "@/lib/content";
import { p } from "@/lib/photos";
import s from "./collections.module.css";

export const metadata: Metadata = {
  title: "Collections & pricing",
  description: "Every Ellie Coburn Photography collection and price, from headshots at $250 to full birth and wedding collections.",
};

const groupPhoto: Record<string, string> = {
  family: "family-006",
  "new-life": "newborn-006",
  birth: "birth-012",
  love: "love-004",
  wedding: "wedding-x23",
  other: "studio-018",
};

export default function Collections() {
  return (
    <div className="wrap">
      <header className={s.head}>
        <h1 className="display">Collections</h1>
        <p className="lede">
          Every price in one place. Pick any line to see open dates and book it.
        </p>
      </header>

      <div className={s.groups}>
        {families.map((f, i) => {
          const items = offerings.filter((o) => o.family === f.id);
          return (
            <section key={f.id} id={f.id} className={s.group} aria-labelledby={`g-${f.id}`}>
              <div className={s.gHead}>
                <span className="small muted num">{String(i + 1).padStart(2, "0")}</span>
                <h2 id={`g-${f.id}`} className="h3">
                  {f.name}
                </h2>
                {f.href && (
                  <Link href={f.href} className="link small">
                    Full details
                  </Link>
                )}
              </div>
              <Photo
                className={s.gPhoto}
                photo={p(groupPhoto[f.id])}
                sizes="(min-width: 900px) 14vw, 30vw"
                ratio="4 / 5"
              />
              <ul role="list" className={s.items}>
                {items.map((o) => (
                  <li key={o.id}>
                    <Link href={`/book?session=${o.id}`} className={s.item}>
                      <span className={s.iName}>{o.name}</span>
                      <span className={s.dots} aria-hidden="true" />
                      <span className={`${s.iPrice} num`}>
                        {o.priceFrom && <span className="muted small">from </span>}
                        {usd(o.price)}
                      </span>
                      {o.note && <span className={`${s.iNote} small muted`}>{o.note}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section className={s.extras} aria-labelledby="alc-h">
        <h2 id="alc-h" className="h3">
          À la carte
        </h2>
        <dl>
          {aLaCarte.map((x) => (
            <div key={x.name}>
              <dt>{x.name}</dt>
              <dd className="num">{x.price}</dd>
            </div>
          ))}
        </dl>
        <p className="small muted">
          A retainer holds your date when you book. It counts toward your collection total, not on top of it.
        </p>
      </section>
    </div>
  );
}
