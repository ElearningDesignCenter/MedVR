/**
 * components/ui/CtaBand.jsx
 * Server component - reads live CTA settings from MongoDB.
 * Props override DB settings when passed explicitly.
 */

import Link from 'next/link';
import { getSettings } from '@/lib/getSettings';

export default async function CtaBand({
  title,
  body,
  primary = { label: 'Book a Demo', href: 'https://calendly.com/m-laduke/30min' },
  secondary = { label: 'Download Outcomes Study', href: '/research' },
}) {
  const settings = await getSettings();

  const headline  = title   ?? settings.cta_headline  ?? 'Ready to See MedVR ED in Action?';
  const subtext   = body    ?? settings.cta_subtext   ?? 'Book a 30-minute demo with our faculty success team.';
  const btnLabel  = primary?.label ?? settings.cta_btn_label ?? 'Book a Demo';
  const btnUrl    = primary?.href  ?? settings.cta_btn_url   ?? 'https://calendly.com/m-laduke/30min';
  const btnIcon   = primary?.icon  ?? 'fa-calendar';

  return (
    <div className="cta-band">
      <div className="cta-inner">
        <h2>{headline}</h2>
        <p>{subtext}</p>
        <div className="cta-btns">
          <Link href={btnUrl} className="btn btn-blue" style={{ fontSize: '15px', padding: '13px 28px' }}>
            <i className={`fa-solid ${btnIcon}`} aria-hidden="true" />
            {btnLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}