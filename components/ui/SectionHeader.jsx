/**
 * Shared eyebrow + heading + description block.
 */
export default function SectionHeader({ label, title, description, center = true, reveal = false }) {
  const classes = ['sec-header', center ? 'center' : '', reveal ? 'reveal' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      {label && <span className="sec-label">{label}</span>}
      <h2 className="sec-h2">{title}</h2>
      {description && <p className="sec-desc">{description}</p>}
    </div>
  );
}
