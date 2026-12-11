import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { p } from "@/lib/photos";
import s from "./about.module.css";

export const metadata: Metadata = {
  title: "About Ellie",
  description:
    "Ellie Coburn was born and raised in San Diego and has photographed births, families and weddings here since 2013.",
};

export default function About() {
  return (
    <article className={`wrap ${s.page}`}>
      <header className={s.head}>
        <h1 className="display">Meet Ellie</h1>
      </header>

      <div className={s.portrait}>
        <Photo photo={p("ellie-x00")} sizes="(min-width: 900px) 34vw, 100vw" ratio="3 / 4" priority />
      </div>

      <div className={s.body}>
        <p className={s.opening}>
          Ellie Coburn was born and raised in San Diego, and has been photographing it professionally since 2013.
        </p>

        <div className="prose">
          <p>
            What started as a childhood hobby turned into an award-winning career, and into thousands of people and
            hundreds of families: births, weddings, and plenty of ordinary evenings at the beach.
          </p>
          <p>
            Her academic background is in biocultural anthropology, where biology meets culture, and she still carries
            out postgraduate research when she isn&rsquo;t working or with her family. The same thing pulls her toward
            both: a love of people, their stories, and how quickly the present becomes the past.
          </p>
          <p>
            She writes, paints a little, and collects books. She&rsquo;s an outspoken advocate for human rights,
            systemic reform and community care.
          </p>
        </div>

        <blockquote className={s.quote}>
          <p className="h3">Being Oliver and Hazel&rsquo;s mama is the great joy of her life, followed closely by sharing it with her wife, Maddie.</p>
        </blockquote>

        <div className="prose">
          <p>
            Motherhood and family are the lens she built this business through. It&rsquo;s why she cares so much about
            preserving childhood as it actually looks, and about being trusted in rooms where families are made.
          </p>
          <p>
            A summer evening on the beach or the day your child is born: Ellie would be glad to be there for either.
          </p>
        </div>

        <p className={s.go}>
          <Link href="/book" className="go">
            Book a session with Ellie
          </Link>
        </p>
      </div>

      <div className={s.second}>
        <Photo photo={p("family-extra-018")} sizes="(min-width: 900px) 40vw, 100vw" ratio="4 / 5" />
      </div>
    </article>
  );
}
