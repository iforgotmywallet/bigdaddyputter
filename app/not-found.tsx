import Link from "next/link";

export default function NotFound() {
  return <main id="main" className="content-hero not-found shell"><p className="eyebrow">404</p><h1>Page not found</h1><p><Link className="button button-dark" href="/">Return to the collection</Link></p></main>;
}
