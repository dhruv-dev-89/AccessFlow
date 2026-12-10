export default function BrandMark({ size = 36, className = "" }) {
  return (
    <img
      src="/accessflow-mark.svg"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`accessflow-brand-mark ${className}`.trim()}
    />
  );
}
