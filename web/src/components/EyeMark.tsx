/** The IOS evil-eye, redrawn as SVG so it stays crisp at any size. */
export function EyeMark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <circle cx="50" cy="50" r="50" fill="#1e2a78" />
      <circle cx="50" cy="50" r="38" fill="#fff" />
      <circle cx="50" cy="50" r="27" fill="#27a9e1" />
      <circle cx="50" cy="50" r="12" fill="#101645" />
    </svg>
  );
}
