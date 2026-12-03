import Link from 'next/link';
import PageHero from '@/components/ui/PageHero';
import ContactForm from '@/components/contact/ContactForm';
import JsonLd from '@/components/seo/JsonLd';
import { siteConfig } from '@/data/site';
import { getSettings } from '@/lib/getSettings';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import '@/styles/pages/contact.css';

export const metadata = pageMetadata({
  title: 'Contact',
  description: 'Contact MedVR Education about XR healthcare simulation for your nursing program or hospital system.',
  path: '/contact',
});

export default async function ContactPage() {
  const settings = await getSettings();

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Contact', path: '/contact' },
      ])} />
      <PageHero
        breadcrumb="Contact"
        eyebrow="Contact"
        title="Talk with"
        highlight="MedVR Education."
        description="Tell us about your program and we will follow up within one business day. You can also book a demo directly."
      />
      <section className="section ct-section">
        <div className="inner ct-grid">
          <div>
            <h2 className="sec-h2">Send a message</h2>
            <ContactForm />
            <p className="ct-alt">
              Looking to partner or bring the library to your institution?{' '}
              <Link href="/partner-with-us#partner-form">Start a partnership application</Link>
              {' '}or{' '}
              <Link href={settings.cta_btn_url || 'https://calendly.com/m-laduke/30min'}>book a demo</Link>.
            </p>
          </div>
          <aside className="ct-aside">
            <h2>Reach us</h2>
            <p>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </p>
            {settings.phone && (
              <p>
                <a href={`tel:${settings.phone.replace(/\D/g, '')}`}>{settings.phone}</a>
              </p>
            )}
            {settings.address && <p>{settings.address}</p>}
            <p className="ct-note">{siteConfig.name}</p>
          </aside>
        </div>
      </section>
    </>
  );
}
