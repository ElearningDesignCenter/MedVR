import { process } from '@/data/partner';

export default function PartnerProcess() {
  return (
    <section className="pp-section">
      <div className="pp-inner">
        <div className="pp-header">
          <div className="pp-eyebrow">How It Works</div>
          <h2 className="pp-headline">From Application to Live in 30 Days</h2>
        </div>

        <div className="pp-steps">
          {process.map((step, i) => (
            <div className="pp-step" key={step.step}>
              <div className="pp-step-badge">{String(i + 1).padStart(2, '0')}</div>
              <div className="pp-step-label">{step.step}</div>
              <h3 className="pp-step-title">{step.title}</h3>
              <p className="pp-step-body">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}