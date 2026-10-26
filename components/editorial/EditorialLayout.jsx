// components/editorial/EditorialLayout.jsx
// Shared layout for the 3 long-form editorial pages.
// Renders: hero image, then alternating content + image blocks,
// with h2/h3 headings, paragraphs, and bullet lists.

import Image from 'next/image';
import Link from 'next/link';

export default function EditorialLayout({ meta, hero, sections, footerLinks }) {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="el-hero">
        <div className="el-hero-inner">
          <h1 className="el-hero-title">{meta.h1}</h1>
          {hero.image && (
            <div className="el-hero-img-wrap">
              <Image
                src={hero.image}
                alt={hero.imageAlt || meta.h1}
                fill
                priority
                className="el-hero-img"
                sizes="(max-width: 900px) 100vw, 900px"
              />
            </div>
          )}
          {hero.intro && (
            <div className="el-hero-intro">
              {hero.intro.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          )}
        </div>
      </section>

      {/* ── Content sections ─────────────────────────────────── */}
      <article className="el-article">
        <div className="el-article-inner">
          {sections.map((section, si) => (
            <section key={si} className="el-section">

              {/* Section heading */}
              {section.h2 && <h2 className="el-h2">{section.h2}</h2>}
              {section.h3 && <h3 className="el-h3">{section.h3}</h3>}

              {/* Optional intro paragraph before image */}
              {section.intro && section.intro.map((p, i) => (
                <p key={i} className="el-p">{p}</p>
              ))}

              {/* Inline image (alternates left/right via CSS nth-child) */}
              {section.image && (
                <div className={`el-section-img-wrap ${si % 2 === 1 ? 'el-section-img--right' : 'el-section-img--left'}`}>
                  <Image
                    src={section.image}
                    alt={section.imageAlt || section.h3 || section.h2 || ''}
                    fill
                    className="el-section-img"
                    sizes="(max-width: 768px) 100vw, 440px"
                  />
                </div>
              )}

              {/* Sub-blocks (h3 + paragraphs inside a section) */}
              {section.blocks && section.blocks.map((block, bi) => (
                <div key={bi} className="el-block">
                  {block.h3 && <h3 className="el-block-h3">{block.h3}</h3>}
                  {block.h4 && <h4 className="el-block-h4">{block.h4}</h4>}
                  {block.paragraphs && block.paragraphs.map((p, pi) => (
                    <p key={pi} className="el-p">{p}</p>
                  ))}
                  {block.bullets && (
                    <ul className="el-bullets">
                      {block.bullets.map((b, bui) => (
                        <li key={bui}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

              {/* Section-level bullets */}
              {section.bullets && (
                <ul className="el-bullets">
                  {section.bullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              )}

              {/* Section-level closing paragraphs */}
              {section.outro && section.outro.map((p, i) => (
                <p key={i} className="el-p">{p}</p>
              ))}
            </section>
          ))}
        </div>
      </article>

      {/* ── Footer link band ──────────────────────────────────── */}
      <nav className="el-footer-links">
        <div className="el-footer-links-inner">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href} className="el-footer-link">
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}