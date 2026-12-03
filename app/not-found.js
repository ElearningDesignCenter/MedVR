import Link from 'next/link';

export const metadata = {
  title: { absolute: 'Page not found | MedVR Education' },
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="section" style={{ textAlign: 'center' }}>
      <div className="inner">
        <span className="sec-label">404</span>
        <h1 className="sec-h2">We couldn&apos;t find that page</h1>
        <p className="sec-desc" style={{ margin: '0 auto 28px' }}>
          The link may be out of date. Try the simulation library, or head back to the homepage.
        </p>
        <div className="cta-btns">
          <Link href="/" className="btn btn-navy">Go to homepage</Link>
          <Link href="/simulation-library" className="btn btn-outline">Browse the library</Link>
        </div>
      </div>
    </section>
  );
}
