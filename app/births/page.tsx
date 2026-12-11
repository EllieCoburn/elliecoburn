import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Faq } from "@/components/Faq";
import { p } from "@/lib/photos";
import { birthCollections, birthFaq, birthLocations, usd } from "@/lib/content";
import s from "./births.module.css";

export const metadata: Metadata = {
  title: "Birth photography in San Diego",
  description:
    "Birth photography at UCSD, Sharp Mary Birch, Kaiser San Diego, birth centers and home births. On call from 38 to 42 weeks. Collections from $2,600.",
};

export default function Births() {
  return (
    <>
      <section className={`night ${s.open}`}>
        <div className={`wrap ${s.openGrid}`}>
          <div className={s.openText}>
            <h1 className="display">
              Birth <em>stories</em>
            </h1>
            <p className="lede">
              There are few keepsakes greater than a photo diary of your little one&rsquo;s grand entrance into the
              world. Let&rsquo;s make yours.
            </p>
            <p>
              <Link href="/book?session=birth-simply-earthside" className="go">
                Check your due month
              </Link>
            </p>
          </div>
          <Photo
            className={s.openPhoto}
            photo={p("birth-011")}
            sizes="(min-width: 900px) 50vw, 100vw"
            ratio="4 / 5"
            priority
          />
        </div>

        <div className={`wrap ${s.terms}`}>
          <dl>
            <div>
              <dt>Births a month</dt>
              <dd className="num">1–2</dd>
            </div>
            <div>
              <dt>Weeks on call</dt>
              <dd className="num">38–42</dd>
            </div>
            <div>
              <dt>From your call</dt>
              <dd className="num">≤ 60 min</dd>
            </div>
            <div>
              <dt>From downtown</dt>
              <dd className="num">35 mi</dd>
            </div>
          </dl>
          <p className="prose small muted">
            Ellie arrives once you&rsquo;re 5–7 centimeters, or within an hour of your &ldquo;go time&rdquo; call, and
            stays until your baby is here. Her phone lets your number and your partner&rsquo;s ring through every
            do-not-disturb setting.
          </p>
        </div>
      </section>

      <section className={`wrap ${s.where}`} aria-labelledby="where-h">
        <h2 id="where-h" className="h3">
          Where Ellie photographs births
        </h2>
        <ul role="list" className={s.places}>
          {birthLocations.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <p className="prose muted">
          Birthing somewhere else within 35 miles of 92101?{" "}
          <Link href="/book?session=birth-simply-earthside" className="link">
            Ask anyway
          </Link>
          . It can usually be arranged.
        </p>
      </section>

      <section className={`wrap ${s.collections}`} aria-labelledby="col-h">
        <h2 id="col-h" className="h2">
          Three <em>collections</em>
        </h2>
        <ol role="list">
          {birthCollections.map((c, i) => (
            <li key={c.id} className={s.collection}>
              <div className={s.cHead}>
                <span className="num muted small">{["I", "II", "III"][i]}</span>
                <h3 className="h3">{c.name}</h3>
                <p className={`${s.price} num`}>{usd(c.price)}</p>
                <Link href={`/book?session=${c.id}`} className="link small">
                  Check my due month
                </Link>
              </div>
              <div className={s.cBody}>
                <p className={s.summary}>{c.summary}</p>
                <ul role="list" className={s.includes}>
                  {c.includes.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`wrap ${s.strip}`} aria-label="From recent births">
        <Photo className={s.stripA} photo={p("birth-026")} sizes="(min-width: 900px) 40vw, 100vw" />
        <Photo className={s.stripB} photo={p("birth-020")} sizes="(min-width: 900px) 26vw, 60vw" />
        <Photo className={s.stripC} photo={p("birth-x03")} sizes="(min-width: 900px) 30vw, 70vw" ratio="4 / 5" />
        <p className={`${s.stripNote} note`}>
          <Link href="/stories/birth" className="link">
            See more birth stories
          </Link>
        </p>
      </section>

      <section className={`wrap ${s.why}`} aria-labelledby="why-h">
        <h2 id="why-h" className="h3">
          Why birth costs what it does
        </h2>
        <div className="prose">
          <p>
            Most of what you&rsquo;re paying for is the month of waiting. For five weeks Ellie keeps her calendar
            clear, stays within an hour of you, and sleeps with her phone on. Then comes a labor that might take three
            hours or thirty, and a full album edited and delivered within three weeks.
          </p>
          <p>
            She has been photographing birth for more than a decade, and knows how to work around a birth team without
            getting in its way.
          </p>
        </div>
      </section>

      <section className={`wrap ${s.faq}`} aria-labelledby="faq-h">
        <h2 id="faq-h" className="h3">
          Questions people ask
        </h2>
        <Faq items={birthFaq} />
      </section>
    </>
  );
}
