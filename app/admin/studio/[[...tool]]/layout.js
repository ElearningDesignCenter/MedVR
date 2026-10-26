/**
 * app/admin/studio/[[...tool]]/layout.js
 * Studio gets its own full-page layout - no admin sidebar.
 */
export default function StudioLayout({ children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000 }}>
      {children}
    </div>
  );
}