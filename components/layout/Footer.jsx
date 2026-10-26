/**
 * components/layout/Footer.jsx
 * Server component - reads live settings from MongoDB.
 */

import Link from 'next/link';
import { siteConfig, footerColumns } from '@/data/site';
import { getSettings } from '@/lib/getSettings';

export default async function Footer() {
  const year     = new Date().getFullYear();
  const settings = await getSettings();

  const socials = [
    { key: 'social_linkedin',  icon: 'fa-linkedin',  label: 'LinkedIn'  },
    { key: 'social_twitter',   icon: 'fa-x-twitter', label: 'Twitter/X' },
    { key: 'social_youtube',   icon: 'fa-youtube',   label: 'YouTube'   },
    { key: 'social_instagram', icon: 'fa-instagram', label: 'Instagram' },
  ].filter((s) => settings[s.key]);

  return (
    <footer className="sitefooter">
      <div className="sf-inner">
        <div className="sf-grid">
          <div className="sf-brand">
            <div className="sf-brand-logo">
              <img src={siteConfig.logoWhite} alt={siteConfig.name} className="logo-img-footer" />
            </div>
            <p>
              World&apos;s largest XR healthcare simulation library. Trusted by 50+ universities
              and hospital systems worldwide.
            </p>

            {/* Contact */}
            <div className="sf-contact">
              {settings.phone && (
                <a className="sf-contact-item" href={`tel:${settings.phone.replace(/\D/g, '')}`}>
                  <i className="fa-solid fa-phone" aria-hidden="true" />
                  {settings.phone}
                </a>
              )}
              {settings.email && (
                <a className="sf-contact-item" href={`mailto:${settings.email}`}>
                  <i className="fa-solid fa-envelope" aria-hidden="true" />
                  {settings.email}
                </a>
              )}
              {settings.address && (
                <span className="sf-contact-item">
                  <i className="fa-solid fa-location-dot" aria-hidden="true" />
                  {settings.address}
                </span>
              )}
            </div>

            {/* Social links */}
            {socials.length > 0 && (
              <div className="sf-socials">
                {socials.map((s) => (
                  <a
                    key={s.key}
                    href={settings[s.key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="sf-social-link"
                  >
                    <i className={`fa-brands ${s.icon}`} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {footerColumns.map((col) => (
            <div className="sf-col" key={col.title}>
              <h4>{col.title}</h4>
              {col.links.map((link) => (
                <Link key={link.label} href={link.href}>{link.label}</Link>
              ))}
            </div>
          ))}
        </div>

        <div className="sf-bottom">
          <p>&copy; {year} MedVR Education. All rights reserved.</p>
          <p>Part of NBME &middot; 3750 Market Street, Philadelphia</p>
        </div>
      </div>
    </footer>
  );
}