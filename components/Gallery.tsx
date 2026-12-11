"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/photos";
import s from "./Gallery.module.css";

export function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const show = (i: number, el: HTMLElement) => {
    opener.current = el;
    setOpen(i);
  };
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    const dlg = dialog.current;
    if (!dlg) return;
    if (open !== null && !dlg.open) dlg.showModal();
    if (open === null && dlg.open) {
      dlg.close();
      opener.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, step]);

  const current = open !== null ? photos[open] : null;

  return (
    <>
      <ul className={s.grid} role="list">
        {photos.map((ph, i) => (
          <li key={ph.src}>
            <button
              className={s.item}
              onClick={(e) => show(i, e.currentTarget)}
              aria-label={`View larger: ${ph.alt}`}
              style={{ aspectRatio: `${ph.w} / ${ph.h}`, background: ph.color }}
            >
              <Image
                src={ph.src}
                alt={ph.alt}
                width={ph.w}
                height={ph.h}
                quality={70}
                sizes="(min-width: 1100px) 31vw, (min-width: 600px) 46vw, 48vw"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className={s.lightbox}
        aria-label={`${title}, photograph ${open !== null ? open + 1 : ""} of ${photos.length}`}
        onClose={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {current && (
          <>
            <div className={s.frame}>
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                width={current.w}
                height={current.h}
                quality={78}
                sizes="100vw"
                style={{ background: current.color }}
              />
            </div>
            <div className={s.controls}>
              <button onClick={() => step(-1)}>Previous</button>
              <span className="num">
                {open! + 1} / {photos.length}
              </span>
              <button onClick={() => step(1)}>Next</button>
              <button onClick={close} className={s.close}>
                Close
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
