import s from "./Faq.module.css";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className={s.list}>
      {items.map((it) => (
        <details key={it.q} className={s.item}>
          <summary>
            <span>{it.q}</span>
            <span className={s.sign} aria-hidden="true" />
          </summary>
          <p className="prose">{it.a}</p>
        </details>
      ))}
    </div>
  );
}
