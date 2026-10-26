import Link from 'next/link';
import SectionHeader from '@/components/ui/SectionHeader';
import { categories } from '@/data/home';

export default function Categories() {
  return (
    <section className="section bg-g">
      <div className="inner">
        <SectionHeader
          label="Simulation Library"
          title="18 Clinical Specialty Categories"
          description="Every core area of nursing and allied health covered. New scenarios added monthly, curated with clinical faculty."
        />
        <div className="cat-grid reveal">
          {categories.map((cat) => (
            <div className="cat-card" key={cat.name}>
              <div className={`cat-icon-wrap ${cat.tone}`.trim()}>
                <i className={`fa-solid ${cat.icon}`} aria-hidden="true" />
              </div>
              <div className="cat-name">{cat.name}</div>
              <div className="cat-count">{cat.count} scenarios</div>
            </div>
          ))}
        </div>
        <div className="cat-cta">
          <Link href="/simulation-library" className="btn btn-outline" style={{ fontSize: 14, padding: '11px 24px' }}>
            <i className="fa-solid fa-table-cells-large" aria-hidden="true" /> Browse Full Library
          </Link>
        </div>
      </div>
    </section>
  );
}
