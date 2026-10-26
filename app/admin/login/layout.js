/**
 * app/admin/login/layout.js
 * Login has its own layout - no sidebar, no session check.
 * Overrides the parent admin/layout.js for this route only.
 */

import '@/styles/admin/login.css';

export const metadata = {
  title: 'Admin Login | MedVR Education',
};

export default function LoginLayout({ children }) {
  return children;
}