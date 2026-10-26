import Link from 'next/link';

/**
 * Navy hero used on every inner page, with an optional breadcrumb above it.
 */
export default function PageHero({ eyebrow, title, highlight, description, breadcrumb }) {
  return (
    <>
      {breadcrumb && (
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <div className="bc-inner">
            <Link href="/">Home</Link>
            <span className="bc-sep" aria-hidden="true">/</span>
            <span className="bc-current">{breadcrumb}</span>
          </div>
        </nav>
      )}
      <section className="page-hero">
        <div className="ph-inner">
          {eyebrow && <div className="ph-eyebrow">{eyebrow}</div>}
          <h1>
            {title} {highlight && <strong>{highlight}</strong>}
          </h1>
          {description && <p className="ph-desc">{description}</p>}
        </div>
      </section>
    </>
  );
}
