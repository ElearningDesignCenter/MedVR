'use client';
/**
 * components/admin/AdminSidebar.jsx
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';

const navItems = [
  {
    section: 'Overview',
    links: [
      { href: '/admin', icon: 'fa-gauge', label: 'Dashboard' },
    ],
  },
  {
    section: 'Leads',
    links: [
      { href: '/admin/leads', icon: 'fa-inbox', label: 'All Leads' },
      { href: '/admin/leads/demo', icon: 'fa-calendar', label: 'Demo Requests' },
    ],
  },
  {
    section: 'Content',
    links: [
      { href: '/admin/blog', icon: 'fa-pen-nib', label: 'Blog' },
      { href: '/admin/simulation-library', icon: 'fa-vr-cardboard', label: 'Simulations' },
      { href: '/admin/team', icon: 'fa-users', label: 'Team' },
      { href: '/admin/studio', icon: 'fa-paintbrush', label: 'Sanity Studio' },
      { href: '/admin/media', icon: 'fa-photo-film', label: 'Media Library' },
    ],
  },
  {
    section: 'Audience',
    links: [
      { href: '/admin/subscribers', icon: 'fa-envelope', label: 'Subscribers' },
    ],
  },
  {
    section: 'System',
    links: [
      { href: '/admin/settings', icon: 'fa-gear', label: 'Settings' },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  function isActive(href) {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname.startsWith(href + '/');
  }

  function handleSignOut() {
    // Use relative URL so it works on any domain (local + production)
    signOut({ callbackUrl: '/admin/login' });
  }

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-logo">
        <span>MedVR Education</span>
        <small>Admin Dashboard</small>
      </div>

      <nav className="admin-nav">
        {navItems.map((group) => (
          <div key={group.section}>
            <div className="admin-nav-section">{group.section}</div>
            {group.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`admin-nav-link ${isActive(link.href) ? 'active' : ''}`}
              >
                <i className={`fa-solid ${link.icon}`} />
                {link.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <div className="admin-sidebar-user">
          <strong>{session?.user?.name ?? 'Admin'}</strong>
          {session?.user?.email}
        </div>
        <button className="admin-signout-btn" onClick={handleSignOut}>
          <i className="fa-solid fa-right-from-bracket" />
          Sign out
        </button>
      </div>
    </aside>
  );
}