import Link from "next/link";
import { Photo } from "@/components/Photo";
import { StoryIndex } from "@/components/StoryIndex";
import { HeroSunset } from "@/components/Sunset";
import { SunMark } from "@/components/Logo";
import { p } from "@/lib/photos";
import { stories } from "@/lib/stories";
import { usd } from "@/lib/content";
import { openDays } from "@/lib/availability";
import { prettyDate, todayInSD } from "@/lib/sun";
import s from "./home.module.css";

export const revalidate = 600;

async function nextEvenings(n: number) {
  const today = todayInSD();
  const [y, m] = today.split("-").map(Number);
  const months = [0, 1, 2].map((i) => new Date(Date.UTC(y, m - 1 + i, 1)).toISOString().slice(0, 7));
  const out = [];
  for (const month of months) {
    for (const d of await openDays("family", month)) {
      out.push({ date: d.date, ...d.slots[0] });
      if (out.length >= n) return out;
    }
  }
  return out;
}

export default async function Home() {
  let evenings: Awaited<ReturnType<typeof nextEvenings>> = [];
  try {
    evenings = await nextEvenings(5);
  } catch (e) {
    console.error("Availability unavailable", e);
  }

  return (
    <>
      {/* Opening spread */}
      <section className={`wrap ${s.hero}`}>
        <h1 className={`display ${s.title}`}>
          Preserving the magic of the <em className="tint">fleeting now.</em>
        </h1>

        <Photo
          className={s.heroMain}
          photo={p("family-020")}
          sizes="(min-width: 900px) 64vw, 100vw"
          priority
          ratio="3 / 2"
        />

        <Photo
          className={s.heroSecond}
          photo={p("family-extra-002")}
          sizes="(min-width: 900px) 22vw, 56vw"
          ratio="4 / 5"
          priority
        />

        <div className={s.heroText}>
          <p className="lede">
            Ellie Coburn photographs births, new babies, families and weddings across San Diego, and has since 2013.
          </p>
          <p className={s.heroGo}>
            <Link href="/book" className="go">
              Find a date
            </Link>
          </p>
        </div>

        <p className={`${s.heroSun} small`}>
          <SunMark className={s.sunIcon} />
          <span>
            <HeroSunset />
          </span>
        </p>
      </section>

      {/* Contents */}
      <section className={`wrap ${s.index}`} aria-labelledby="stories-h">
        <StoryIndex
          heading={
            <div>
              <h2 id="stories-h" className="h2">
                Every kind of <em>beginning</em>
              </h2>
              <p className={`muted ${s.indexIntro}`}>
                Births, first homes, proposals, first birthdays. Pick one to see the whole story.
              </p>
            </div>
          }
          items={stories.map((st) => ({
            href: `/stories/${st.slug}`,
            name: st.name,
            line: st.line,
            from: `from ${usd(st.from)}`,
            photo: st.cover,
          }))}
        />
      </section>

      {/* A pause: two photographs and Ellie's own words */}
      <section className={`wrap ${s.essay}`} aria-label="From Ellie">
        <Photo className={s.essayA} photo={p("love-013")} sizes="(min-width: 900px) 34vw, 78vw" ratio="4 / 5" />
        <blockquote className={s.quote}>
          <p className="h3">
            “There is truly no greater privilege than being invited to capture the love and <em>precious, fleeting
            moments</em> among families.”
          </p>
          <footer className="note">Ellie</footer>
        </blockquote>
        <Photo className={s.essayB} photo={p("newborn-008")} sizes="(min-width: 900px) 42vw, 92vw" />
      </section>

      {/* Births */}
      <section className={`night ${s.births}`} aria-labelledby="births-h">
        <div className={`wrap ${s.birthsGrid}`}>
          <Photo className={s.birthsPhoto} photo={p("birth-x02")} sizes="(min-width: 900px) 52vw, 100vw" ratio="5 / 4" />
          <div className={s.birthsText}>
            <h2 id="births-h" className="h2">
              On call from <em>thirty&#8209;eight weeks.</em>
            </h2>
            <p className="prose">
              Ellie takes one or two births a month. From week 38 to week 42 she stays in San Diego, your number rings
              through her do-not-disturb, and she can be with you within an hour of your call.
            </p>

            <figure className={s.weeks} aria-label="On call from week 38 through week 42">
              <ol role="list">
                {[36, 37, 38, 39, 40, 41, 42].map((w) => (
                  <li key={w} data-on={w >= 38} className="num">
                    {w}
                  </li>
                ))}
              </ol>
              <figcaption className="note">weeks pregnant · on call from 38 to 42</figcaption>
            </figure>

            <p className={s.birthsMeta}>
              <span className="num">Collections from $2,600</span>
              <Link href="/births" className="go">
                Birth photography
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Booking */}
      <section className={`wrap ${s.book}`} aria-labelledby="book-h">
        <div className={s.bookText}>
          <h2 id="book-h" className="h2">
            Pick an evening. <em>See the exact time.</em>
          </h2>
          <p className="prose">
            Outdoor sessions are timed to that day&rsquo;s sunset, so the booking calendar shows your real start time.
            Choose a date, pay a retainer to hold it, and Ellie sends your contract and a short planning questionnaire.
          </p>
          <p className="prose muted small">
            Births are booked by due month, and weddings by date. Newborn and studio sessions have morning and early
            afternoon times.
          </p>
        </div>

        <div className={s.bookList}>
          <h3 className={s.bookListHead}>Next open evenings for a family story</h3>
          {evenings.length ? (
            <ol role="list">
              {evenings.map((e) => (
                <li key={e.date}>
                  <Link href={`/book?session=family&date=${e.date}`} className={s.evening}>
                    <span className={s.eveningDate}>
                      <span className={s.long}>{prettyDate(e.date)}</span>
                      <span className={s.short}>
                        {prettyDate(e.date, { weekday: "short", month: "short", day: "numeric" })}
                      </span>
                    </span>
                    <span className="num">starts {e.label}</span>
                    <span className="num muted">sunset {e.sunset}</span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">The calendar is loading slowly. The booking page has every date.</p>
          )}
          <p className={s.bookAll}>
            <Link href="/book" className="go">
              Every session and date
            </Link>
          </p>
        </div>
      </section>

      {/* Ellie */}
      <section className={`wrap ${s.about}`} aria-labelledby="about-h">
        <Photo className={s.aboutPhoto} photo={p("ellie-x00")} sizes="(min-width: 900px) 26vw, 60vw" ratio="3 / 4" />
        <div className={s.aboutText}>
          <h2 id="about-h" className="h3">
            Born and raised in San Diego, photographing it since <span className="num">2013</span>.
          </h2>
          <p className="prose">
            Ellie trained in biocultural anthropology, and still does research in it. That curiosity about people, how
            they love and grow and gather, is most of what she brings to a session. She&rsquo;s mama to Oliver and Hazel,
            and married to Maddie.
          </p>
          <p>
            <Link href="/about" className="link">
              More about Ellie
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
