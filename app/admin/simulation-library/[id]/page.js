/**
 * app/admin/simulation-library/[id]/page.js
 */

import { notFound } from 'next/navigation';
import { getScenariosCollection } from '@/lib/mongodb/collections';
import { ObjectId } from 'mongodb';
import ScenarioForm from '@/components/admin/ScenarioForm';

export const metadata = { title: 'Edit Scenario | MedVR Admin' };

export default async function EditScenarioPage({ params }) {
  const { id } = await params;

  let scenario;
  try {
    const collection = await getScenariosCollection();
    const doc = await collection.findOne({ _id: new ObjectId(id) });
    if (!doc) notFound();
    scenario = { ...doc, _id: doc._id.toString() };
  } catch {
    notFound();
  }

  return (
    <div className="admin-content">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Edit Scenario</h1>
          <p className="admin-page-sub">{scenario.title}</p>
        </div>
      </div>
      <ScenarioForm initial={scenario} isEdit />
    </div>
  );
}