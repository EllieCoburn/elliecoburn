"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";

const links = [
  { href: "/stories", label: "Stories" },
  { href: "/births", label: "Births" },
  { href: "/weddings", label: "Weddings" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About" },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) close.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  const current = (href: string) => (path === href || path.startsWith(href + "/") ? "page" : undefined);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header" data-scrolled={scrolled}>
        <div className="bar wrap">
          <Link href="/" className="brand" aria-label="Ellie Coburn Photography, home">
            <Logo />
          </Link>
          <nav className="nav" aria-label="Main">
            {links.map((l) => (
              <Link key={l.href} href={l.href} aria-current={current(l.href)}>
                {l.label}
              </Link>
            ))}
            <Link href="/book" className="nav-book" aria-current={current("/book")}>
              Book a date
            </Link>
          </nav>
          <div className="mobile-actions">
            <Link href="/book" className="nav-book">
              Book
            </Link>
            <button
              ref={toggle}
              className="menu-toggle"
              aria-expanded={open}
              aria-controls="menu-sheet"
              onClick={() => setOpen(true)}
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      <div id="menu-sheet" className="sheet" hidden={!open} role="dialog" aria-modal="true" aria-label="Menu">
        <div className="bar">
          <Link href="/" className="brand" aria-label="Home">
            <Logo />
          </Link>
          <button ref={close} className="menu-toggle" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <nav aria-label="Main">
          <ol role="list">
            {[...links, { href: "/book", label: "Book a date" }].map((l, i) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={current(l.href)}>
                  <span className="num">{String(i + 1).padStart(2, "0")}</span>
                  {l.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <p className="sheet-foot small muted">
          San Diego, since 2013.{" "}
          <a className="link" href="https://instagram.com/elliecoburnphotos">
            Instagram
          </a>
        </p>
      </div>
    </>
  );
}
