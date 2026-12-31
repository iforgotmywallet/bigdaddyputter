/** Shows that something is on record. The real value is never passed in, so it cannot be recovered from the page. */
export function MaskedValue({ label }: { label: string }) {
  return <span className="masked-value" title={label}>
    <span className="masked-code" aria-hidden="true" />
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11" /></svg>
    <span className="sr-only">{label}</span>
  </span>;
}
