import Hero from '@/components/home/Hero';
import Partners from '@/components/home/Partners';
import Stats from '@/components/home/Stats';
import Testimonials from '@/components/home/Testimonials';
import WhyMedVR from '@/components/home/WhyMedVR';
import AiHumansFeature from '@/components/home/AiHumansFeature';
import PlatformFeature from '@/components/home/PlatformFeature';
import XrFeatures from '@/components/home/XrFeatures';
import NursingCurriculum from '@/components/home/NursingCurriculum';
import HrsVideo from '@/components/home/HrsVideo';
import MixedReality from '@/components/home/MixedReality';
import Categories from '@/components/home/Categories';
import CtaBand from '@/components/ui/CtaBand';
import { pageMetadata } from '@/lib/seo';
import '@/styles/pages/home.css';

export const metadata = pageMetadata({
  title: 'XR in healthcare | XR Healthcare Nursing Training Solutions',
  description:
    "MedVR Education's off-the-shelf and customized XR healthcare training solutions are designed to provide quality Nursing training in the field of healthcare.",
  path: '/',
});

export default function HomePage() {
  return (
    <>
      <Hero />
      <Partners />
      <Stats />
      {/* Trust signals sit before feature explanations - see copy refresh notes. */}
      <Testimonials />
      <WhyMedVR />
      <AiHumansFeature />
      <PlatformFeature />
      <XrFeatures />
      <NursingCurriculum />
      <HrsVideo />
      <MixedReality />
      <Categories />
      <CtaBand />
    </>
  );
}
