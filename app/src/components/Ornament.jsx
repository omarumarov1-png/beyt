// Girih tile band (8-point stars and crosses, the Isfahan tilework repeat) and a small shamseh (sun medallion).
export function Band({ className = "" }) {
  return (
    <svg className={"band " + className} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id="girih" width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="var(--lapis)" />
          <path d="M14 3l3.2 7.8L25 14l-7.8 3.2L14 25l-3.2-7.8L3 14l7.8-3.2z" fill="var(--turq)" />
          <path d="M14 8.5l1.6 3.9 3.9 1.6-3.9 1.6L14 19.5l-1.6-3.9L8.5 14l3.9-1.6z" fill="var(--saffron)" />
          <path d="M0 0l3 3M28 0l-3 3M0 28l3-3M28 28l-3-3" stroke="var(--saffron)" strokeWidth="1.4" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#girih)" />
    </svg>
  );
}
export function Shamseh({ size = 44, children, className = "" }) {
  const pts = [...Array(16).keys()].map((i) => { const a = (i * Math.PI) / 8, r = i % 2 ? 15.5 : 22; return `${24 + r * Math.sin(a)},${24 - r * Math.cos(a)}`; }).join(" ");
  return (
    <span className={"shamseh " + className} style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true"><polygon points={pts} /><circle cx="24" cy="24" r="13" /></svg>
      <b>{children}</b>
    </span>
  );
}
// knotted rule between sections: a line with a small lozenge in the middle
export const Rule = () => <div className="rule" aria-hidden="true"><i /><span /><i /></div>;
