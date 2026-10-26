/**
 * app/admin/leads/page.js
 */

import LeadsTable from '@/components/admin/LeadsTable';

export const metadata = { title: 'Leads | MedVR Admin' };

export default function LeadsPage() {
  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Leads</h1>
          <p className="admin-page-sub">All contact form submissions - partner, demo, and general inquiries</p>
        </div>
      </div>
      <LeadsTable type="all" />
    </div>
  );
}