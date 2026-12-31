/** Shows that something is on record. The real value is never passed in, so it cannot be recovered from the page. */
export function MaskedValue({ label }: { label: string }) {
  return <span className="masked-value"><span className="masked-code" aria-hidden="true" />{label}</span>;
}
