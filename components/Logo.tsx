import { LOGO_PATHS } from "./logo-paths";

/** The full lockup. Colors come from --logo-a / --logo-b so it can sit on dark grounds. */
export function Logo({ title = "Ellie Coburn Photography" }: { title?: string }) {
  return (
    <svg viewBox="0 0 2908 1088" role="img" aria-label={title} dangerouslySetInnerHTML={{ __html: LOGO_PATHS }} />
  );
}

/** Just the sun setting over the hill. */
export function SunMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="700 -10 1555 490"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: LOGO_PATHS }}
    />
  );
}
