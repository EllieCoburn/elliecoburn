"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Photo } from "@/lib/photos";
import s from "./StoryIndex.module.css";

export type IndexItem = { href: string; name: string; line: string; from: string; photo: Photo };

/**
 * A table of contents for the work. On wide screens the photograph beside the list
 * follows whichever row you're on; on small screens each row carries its own.
 */
export function StoryIndex({ items, heading }: { items: IndexItem[]; heading: React.ReactNode }) {
  const [active, setActive] = useState(0);
  return (
    <div className={s.root}>
      <div className={s.aside}>
        {heading}
        <div className={s.preview} aria-hidden="true">
          {items.map((it, i) => (
            <Image
              key={it.href}
              src={it.photo.src}
              alt=""
              width={it.photo.w}
              height={it.photo.h}
              sizes="(min-width: 900px) 30vw, 1px"
              quality={70}
              data-on={i === active}
              style={{ background: it.photo.color }}
            />
          ))}
        </div>
      </div>
      <ol className={s.list} role="list">
        {items.map((it, i) => (
          <li key={it.href}>
            <Link
              href={it.href}
              className={s.row}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              data-on={i === active}
            >
              <span className={`${s.n} num`}>{String(i + 1).padStart(2, "0")}</span>
              <span className={s.name}>{it.name}</span>
              <span className={s.line}>{it.line}</span>
              <span className={`${s.from} num`}>{it.from}</span>
              <span className={s.thumb} aria-hidden="true">
                <Image src={it.photo.src} alt="" width={it.photo.w} height={it.photo.h} sizes="96px" quality={70} />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
