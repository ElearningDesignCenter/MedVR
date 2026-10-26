/**
 * app/admin/leads/demo/page.js
 */

import LeadsTable from '@/components/admin/LeadsTable';

export const metadata = { title: 'Demo Requests | MedVR Admin' };

export default function DemoRequestsPage() {
  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Demo Requests</h1>
          <p className="admin-page-sub">Incoming demo booking requests</p>
        </div>
        <a
          href="https://calendly.com/m-laduke/30min"
          target="_blank"
          rel="noopener noreferrer"
          className="admin-btn admin-btn--blue"
        >
          <i className="fa-solid fa-calendar-plus" /> Open Calendly
        </a>
      </div>
      <LeadsTable type="demo" />
    </div>
  );
}