import PageHero from '@/components/ui/PageHero';
import CtaBand from '@/components/ui/CtaBand';

export const metadata = {
  title: 'Research',
  description: 'Peer-reviewed studies and partner outcomes data on XR simulation in health science education.',
};

export default function ResearchPage() {
  return (
    <>
      <PageHero
        breadcrumb="Research"
        eyebrow="Research"
        title="Evidence From"
        highlight="Real Programs."
        description="Peer-reviewed studies and partner outcomes data on XR simulation in health science education."
      />
      <section className="section">
        <div className="inner">
          <p className="sec-desc">
            Content for this page goes here. Compose it from the shared components in
            <code> components/ui/</code> and the section patterns in <code>components/home/</code>.
          </p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
