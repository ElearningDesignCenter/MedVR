import { NextResponse } from 'next/server';
import { getScenariosCollection } from '@/lib/mongodb/collections';
import { ACTIVE_SCENARIO_FILTER } from '@/lib/scenarios';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    if (!slug) return NextResponse.json({ success: false, error: 'slug required' }, { status: 400 });

    const col      = await getScenariosCollection();
    const scenario = await col.findOne({ slug, ...ACTIVE_SCENARIO_FILTER });
    if (!scenario) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });

    const { _id, ...s } = scenario;
    return NextResponse.json({ success: true, scenario: { ...s, _id: _id.toString() } });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}