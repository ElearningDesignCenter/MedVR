/**
 * app/admin/page.js
 * Dashboard home - live stats from MongoDB + Sanity
 */

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { getInquiriesCollection, getScenariosCollection, getSubscribersCollection, getSimulationViewsCollection } from '@/lib/mongodb/collections';
import { fetchSanity } from '@/lib/sanity/fetch';
import { ALL_POSTS_QUERY } from '@/lib/sanity/queries';
import Link from 'next/link';

export const metadata = { title: 'Dashboard | MedVR Admin' };
export const dynamic = 'force-dynamic';

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  // Fetch all stats in parallel
  const [
    inquiriesCol,
    scenariosCol,
    subscribersCol,
    viewsCol,
    posts,
  ] = await Promise.all([
    getInquiriesCollection(),
    getScenariosCollection(),
    getSubscribersCollection(),
    getSimulationViewsCollection(),
    fetchSanity(ALL_POSTS_QUERY).catch(() => []),
  ]);

  const now       = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    totalLeads,
    leadsThisMonth,
    leadsLastMonth,
    totalScenarios,
    totalSubscribers,
    subscribersThisMonth,
    totalViews,
    recentLeads,
    topScenarios,
    demoRequests,
  ] = await Promise.all([
    inquiriesCol.countDocuments(),
    inquiriesCol.countDocuments({ createdAt: { $gte: thisMonth } }),
    inquiriesCol.countDocuments({ createdAt: { $gte: lastMonth, $lt: thisMonth } }),
    scenariosCol.countDocuments(),
    subscribersCol.countDocuments(),
    subscribersCol.countDocuments({ createdAt: { $gte: thisMonth } }),
    viewsCol.countDocuments(),
    inquiriesCol.find().sort({ createdAt: -1 }).limit(5).toArray(),
    viewsCol.aggregate([
      { $group: { _id: '$scenarioId', title: { $first: '$title' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]).toArray(),
    inquiriesCol.countDocuments({ type: 'demo' }),
  ]);

  const leadsDelta = leadsLastMonth > 0
    ? Math.round(((leadsThisMonth - leadsLastMonth) / leadsLastMonth) * 100)
    : leadsThisMonth > 0 ? 100 : 0;

  const stats = [
    { label: 'Total Leads',    value: totalLeads,       sub: `+${leadsThisMonth} this month`,  icon: 'fa-inbox',        color: '#1A6FA0', href: '/admin/leads' },
    { label: 'Blog Posts',     value: posts.length,     sub: 'Published posts',                icon: 'fa-pen-nib',      color: '#10b981', href: '/admin/blog' },
    { label: 'Scenarios',      value: totalScenarios,   sub: 'In library',                     icon: 'fa-vr-cardboard', color: '#f59e0b', href: '/admin/simulation-library' },
    { label: 'Subscribers',    value: totalSubscribers, sub: `+${subscribersThisMonth} this month`, icon: 'fa-envelope', color: '#8b5cf6', href: '/admin/subscribers' },
    { label: 'Demo Requests',  value: demoRequests,     sub: 'Total received',                 icon: 'fa-calendar',     color: '#ef4444', href: '/admin/leads/demo' },
    { label: 'Scenario Views', value: totalViews,       sub: 'All time',                       icon: 'fa-eye',          color: '#0d9488', href: '/admin/simulation-library' },
  ];

  return (
    <div className="admin-content">

      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">
            Welcome back, {session?.user?.name ?? 'Admin'} 👋
          </h1>
          <p className="admin-page-sub">
            {formatDate(now)} · MedVR Education Admin Dashboard
          </p>
        </div>
        <Link href="/admin/leads" className="admin-btn admin-btn--primary">
          <i className="fa-solid fa-inbox" /> View All Leads
        </Link>
      </div>

      {/* Stat cards */}
      <div className="admin-stats-grid">
        {stats.map((s) => (
          <Link href={s.href} key={s.label} className="admin-stat-card" style={{ textDecoration: 'none' }}>
            <i className={`fa-solid ${s.icon} admin-stat-icon`} style={{ color: s.color }} />
            <div className="admin-stat-label">{s.label}</div>
            <div className="admin-stat-value">{s.value}</div>
            <div className="admin-stat-sub">{s.sub}</div>
          </Link>
        ))}
      </div>

      {/* Bottom grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        {/* Recent Leads */}
        <div className="admin-card">
          <div className="admin-card-header">
            <span className="admin-card-title">Recent Leads</span>
            <Link href="/admin/leads" className="admin-btn admin-btn--outline admin-btn--sm">View all</Link>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Institution</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentLeads.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: '#6b7280', padding: '24px' }}>No leads yet</td></tr>
                ) : recentLeads.map((lead) => (
                  <tr key={lead._id.toString()}>
                    <td style={{ fontWeight: 600 }}>{lead.name ?? `${lead.firstName} ${lead.lastName}`}</td>
                    <td style={{ color: '#6b7280', fontSize: '13px' }}>{lead.institution ?? lead.org ?? '-'}</td>
                    <td><span className="admin-badge admin-badge--new">{lead.type}</span></td>
                    <td style={{ color: '#6b7280', fontSize: '12px', whiteSpace: 'nowrap' }}>{formatDate(lead.createdAt)}</td>
                    <td><span className={`admin-badge admin-badge--${lead.status ?? 'new'}`}>{lead.status ?? 'new'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Top Scenarios */}
          <div className="admin-card">
            <div className="admin-card-header">
              <span className="admin-card-title">Top Viewed Scenarios</span>
              <Link href="/admin/simulation-library" className="admin-btn admin-btn--outline admin-btn--sm">View all</Link>
            </div>
            <div style={{ padding: '8px 0' }}>
              {topScenarios.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#6b7280', padding: '16px', fontSize: '13px' }}>No views tracked yet</p>
              ) : topScenarios.map((s, i) => (
                <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 20px', borderBottom: i < topScenarios.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                  <span style={{ width: '24px', height: '24px', background: '#eaf5fb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#1A6FA0', flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ flex: 1, fontSize: '13.5px', fontWeight: 500, color: '#374151' }}>{s.title ?? `Scenario #${s._id}`}</span>
                  <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>{s.count} views</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Blog Posts */}
          <div className="admin-card">
            <div className="admin-card-header">
              <span className="admin-card-title">Recent Blog Posts</span>
              <Link href="/admin/blog" className="admin-btn admin-btn--outline admin-btn--sm">View all</Link>
            </div>
            <div style={{ padding: '8px 0' }}>
              {posts.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#6b7280', padding: '16px', fontSize: '13px' }}>No posts yet</p>
              ) : posts.slice(0, 4).map((post, i) => (
                <div key={post._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 20px', borderBottom: i < 3 ? '1px solid #f3f4f6' : 'none' }}>
                  <i className="fa-solid fa-pen-nib" style={{ color: '#10b981', fontSize: '13px', flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: '13.5px', fontWeight: 500, color: '#374151' }}>{post.title}</span>
                  <span style={{ fontSize: '11px', color: '#6b7280', whiteSpace: 'nowrap' }}>{formatDate(post.publishedAt)}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}