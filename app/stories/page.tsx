import type { Metadata } from "next";
import { StoryIndex } from "@/components/StoryIndex";
import { stories } from "@/lib/stories";
import { usd } from "@/lib/content";
import s from "./stories.module.css";

export const metadata: Metadata = {
  title: "Stories",
  description: "Birth, newborn, family, love, wedding, studio and branding photography by Ellie Coburn in San Diego.",
};

export default function Stories() {
  const total = stories.reduce((n, x) => n + x.gallery.length, 0);
  return (
    <div className={`wrap ${s.indexPage}`}>
      <StoryIndex
        heading={
          <div>
            <h1 className="h2">
              The <em>stories</em>
            </h1>
            <p className="muted" style={{ marginTop: "1rem", maxWidth: "22rem" }}>
              <span className="num">{total}</span> photographs from more than a decade of San Diego births, beaches,
              living rooms and wedding days.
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
    </div>
  );
}
