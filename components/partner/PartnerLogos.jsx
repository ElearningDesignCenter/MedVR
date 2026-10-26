import Image from 'next/image';
import { partnerLogos } from '@/data/partner';

export default function PartnerLogos() {
  return (
    <section className="pl-section">
      <div className="pl-inner">
        <p className="pl-label">Trusted by 50+ Institutions</p>
        <div className="pl-logos">
          {partnerLogos.map((logo) => (
            <Image
              key={logo.name}
              src={logo.src}
              alt={logo.name}
              width={140}
              height={36}
              className="pl-logo-item"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
