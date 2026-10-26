/**
 * app/admin/simulation-library/new/page.js
 */

import ScenarioForm from '@/components/admin/ScenarioForm';

export const metadata = { title: 'New Scenario | MedVR Admin' };

export default function NewScenarioPage() {
  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">New Scenario</h1>
          <p className="admin-page-sub">Add a new simulation scenario to the library</p>
        </div>
      </div>
      <ScenarioForm />
    </div>
  );
}