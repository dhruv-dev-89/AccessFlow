export default function BrandMark({ size = 36, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`af-brand-mark ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      A
    </span>
  );
}
