/**
 * app/admin/layout.js
 */

import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminSessionProvider from '@/components/admin/SessionProvider';
import AdminProgressBar from '@/components/admin/AdminProgressBar';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import '@/styles/admin/layout.css';

export const metadata = {
  title: 'Admin | MedVR Education',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return (
      <AdminSessionProvider>
        <div style={{ minHeight: '100vh' }}>{children}</div>
      </AdminSessionProvider>
    );
  }

  return (
    <AdminSessionProvider>
      <AdminProgressBar />
      <div className="admin-shell">
        <AdminSidebar />
        <div className="admin-main">
          {children}
        </div>
      </div>
    </AdminSessionProvider>
  );
}