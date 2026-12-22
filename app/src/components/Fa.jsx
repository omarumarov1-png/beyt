export default function Fa({ children, size, nast, className = "" }) {
  return <span className={(nast ? "nast " : "fa ") + className} lang="fa" dir="rtl" style={size ? { fontSize: size + "em" } : undefined}>{children}</span>;
}
