import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Faq } from "@/components/Faq";
import { p } from "@/lib/photos";
import { usd, weddingCollections, weddingExtras, weddingFaq, weddingTravel } from "@/lib/content";
import s from "./weddings.module.css";

export const metadata: Metadata = {
  title: "Wedding & elopement photography",
  description:
    "San Diego wedding photography by Ellie Coburn. One wedding a month, every image retouched. Collections from $2,600, elopements from $1,800.",
};

export default function Weddings() {
  return (
    <>
      <section className={`wrap ${s.open}`}>
        <h1 className={`display ${s.title}`}>Weddings &amp; elopements</h1>
        <Photo className={s.openA} photo={p("wedding-x33")} sizes="(min-width: 900px) 40vw, 100vw" priority ratio="4 / 5" />
        <Photo className={s.openB} photo={p("wedding-x09")} sizes="(min-width: 900px) 24vw, 50vw" ratio="3 / 4" />
        <div className={s.openText}>
          <p className="lede">
            Ellie photographs one wedding a month, so yours gets her full attention, and every image in your gallery is
            retouched by hand.
          </p>
          <p className="muted">
            Elopements start at <span className="num">$1,800</span>. Full wedding collections run from{" "}
            <span className="num">$2,600</span> to <span className="num">$5,000</span>.
          </p>
          <p>
            <Link href="/book?session=wedding-classic-bloom" className="go">
              Check your date
            </Link>
          </p>
        </div>
      </section>

      <section className={`wrap ${s.collections}`} aria-labelledby="wc-h">
        <div className={s.colHead}>
          <h2 id="wc-h" className="h2">
            Collections
          </h2>
          <p className="muted small">
            Every collection includes a booking consultation and questionnaire, an online gallery you can download, and
            five years of gallery storage.
          </p>
        </div>
        <table className={s.table}>
          <caption className="visually-hidden">Wedding collections and what each includes</caption>
          <thead>
            <tr>
              <th scope="col">Collection</th>
              <th scope="col">Coverage &amp; images</th>
              <th scope="col" className={s.right}>
                Price
              </th>
            </tr>
          </thead>
          <tbody>
            {weddingCollections.map((c) => (
              <tr key={c.id}>
                <th scope="row">
                  <span className={s.cName}>{c.name}</span>
                  <Link href={`/book?session=${c.id}`} className="link small">
                    Check your date
                  </Link>
                </th>
                <td>
                  <ul role="list">
                    {c.includes.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </td>
                <td className={`${s.right} ${s.price} num`}>{usd(c.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={`wrap ${s.extras}`}>
        <div>
          <h2 className="h3">Add to any collection</h2>
          <dl className={s.list}>
            {weddingExtras.map((x) => (
              <div key={x.name}>
                <dt>{x.name}</dt>
                <dd className="num">{x.price}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="h3">Travel</h2>
          <dl className={s.list}>
            {weddingTravel.map((x) => (
              <div key={x.place}>
                <dt>{x.place}</dt>
                <dd className="num">{x.fee}</dd>
              </div>
            ))}
          </dl>
          <p className="small muted" style={{ marginTop: "1rem" }}>
            Anywhere more than 100 miles round trip from 92113 is quoted case by case.
          </p>
        </div>
      </section>

      <section className={`wrap ${s.strip}`} aria-label="From recent weddings">
        <Photo className={s.sA} photo={p("wedding-x26")} sizes="(min-width: 900px) 28vw, 60vw" />
        <Photo className={s.sB} photo={p("wedding-x31")} sizes="(min-width: 900px) 44vw, 100vw" />
        <Photo className={s.sC} photo={p("wedding-x36")} sizes="(min-width: 900px) 22vw, 45vw" />
        <p className={`${s.sNote} small`}>
          <Link href="/stories/weddings" className="link">
            More weddings
          </Link>
        </p>
      </section>

      <section className={`wrap ${s.faq}`} aria-labelledby="wf-h">
        <h2 id="wf-h" className="h3">
          Questions couples ask
        </h2>
        <Faq items={weddingFaq} />
      </section>
    </>
  );
}
