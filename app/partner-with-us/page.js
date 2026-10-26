import PartnerHero from '@/components/partner/PartnerHero';
import PartnerTypes from '@/components/partner/PartnerTypes';
import PartnerBenefits from '@/components/partner/PartnerBenefits';
import PartnerProcess from '@/components/partner/PartnerProcess';
import PartnerTestimonial from '@/components/partner/PartnerTestimonial';
import Partners from '@/components/home/Partners';
import PartnerForm from '@/components/partner/PartnerForm';
import CtaBand from '@/components/ui/CtaBand';
import '@/styles/pages/partner.css';

export const metadata = {
  title: "Partner With Us | MedVR Education",
  description:
    "Join MedVR Education's growing network of university and hospital partners. Bring cutting-edge XR clinical simulation to your learners - off the shelf or fully customized.",
};

export default function PartnerWithUsPage() {
  return (
    <>
      <PartnerHero />
      <Partners />
      <PartnerTypes />
      <PartnerBenefits />
      <PartnerProcess />
      <PartnerForm />
    </>
  );
}