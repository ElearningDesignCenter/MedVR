'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { navLinks, siteConfig } from '@/data/site';

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the drawer whenever the route changes.
  useEffect(() => { setOpen(false); }, [pathname]);

  // Lock body scroll while the mobile drawer is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const isActive = (href) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <nav className="sitenav">
      <div className="sitenav-inner">
        <Link href="/" className="site-logo" aria-label={`${siteConfig.name} home`}>
          <img src={siteConfig.logo} alt={siteConfig.name} className="logo-img" />
        </Link>

        <div className="nav-links">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isActive(link.href) ? 'active' : undefined}
              aria-current={isActive(link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="nav-right">
          <Link href="https://platform.medvr.education/signin" className="nav-login">Log In</Link>
          <Link href="https://calendly.com/m-laduke/30min" className="nav-cta">Book a Demo</Link>
        </div>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-drawer"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <i className={open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} aria-hidden="true" />
        </button>
      </div>

      {open && (
        <div className="nav-drawer" id="nav-drawer">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isActive(link.href) ? 'active' : undefined}
            >
              {link.label}
            </Link>
          ))}
          <div className="drawer-actions">
            <Link href="/login" className="btn btn-outline">Log In</Link>
            <Link href="https://calendly.com/m-laduke/30min" className="btn btn-blue">Book a Demo</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
