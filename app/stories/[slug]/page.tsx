import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Gallery } from "@/components/Gallery";
import { stories, storyBySlug } from "@/lib/stories";
import { usd } from "@/lib/content";
import s from "../stories.module.css";

export function generateStaticParams() {
  return stories.map((x) => ({ slug: x.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const st = storyBySlug((await params).slug);
  if (!st) return {};
  return { title: `${st.name} stories`, description: st.intro, openGraph: { images: [st.cover.src] } };
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const st = storyBySlug((await params).slug);
  if (!st) notFound();
  const i = stories.indexOf(st);
  const next = stories[(i + 1) % stories.length];

  return (
    <article className="wrap">
      <header className={s.head}>
        <p className={`${s.crumb} small`}>
          <Link href="/stories" className="link">
            Stories
          </Link>{" "}
          <span className="muted">/ {String(i + 1).padStart(2, "0")}</span>
        </p>
        <h1 className={`display ${s.title}`}>
          {st.name} <em>stories</em>
        </h1>
        <div className={s.intro}>
          <p className="lede">{st.intro}</p>
          <dl className={`${s.facts} small`}>
            <div>
              <dt className="muted">Collections</dt>
              <dd className="num">from {usd(st.from)}</dd>
            </div>
            <div>
              <dt className="muted">Photographs below</dt>
              <dd className="num">{st.gallery.length}</dd>
            </div>
          </dl>
          <p className={s.links}>
            <Link href={`/book?session=${st.book}`} className="go">
              Book a {st.name.toLowerCase()} session
            </Link>
            <Link href={st.more.href} className="link small">
              {st.more.label}
            </Link>
          </p>
        </div>
      </header>

      <Gallery photos={st.gallery} title={`${st.name} stories`} />

      <nav className={s.next} aria-label="Next story">
        <span className="muted small">Next</span>
        <Link href={`/stories/${next.slug}`}>
          {next.name} <em>stories</em> →
        </Link>
      </nav>
    </article>
  );
}
