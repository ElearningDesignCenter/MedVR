import PartnerHero from '@/components/partner/PartnerHero';
import PartnerTypes from '@/components/partner/PartnerTypes';
import PartnerBenefits from '@/components/partner/PartnerBenefits';
import PartnerProcess from '@/components/partner/PartnerProcess';
import PartnerTestimonial from '@/components/partner/PartnerTestimonial';
import Partners from '@/components/home/Partners';
import PartnerForm from '@/components/partner/PartnerForm';
import CtaBand from '@/components/ui/CtaBand';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import '@/styles/pages/partner.css';

export const metadata = pageMetadata({
  title: 'Partner With Us',
  description:
    "Join MedVR Education's growing network of university and hospital partners. Bring cutting-edge XR clinical simulation to your learners - off the shelf or fully customized.",
  path: '/partner-with-us',
  image: '/partner-hero-bg.jpg',
});

export default function PartnerWithUsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Partner With Us', path: '/partner-with-us' },
      ])} />
      <PartnerHero />
      <Partners />
      <PartnerTypes />
      <PartnerBenefits />
      <PartnerProcess />
      <PartnerForm />
    </>
  );
}