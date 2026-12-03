import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/options';
import { redirect } from 'next/navigation';
import MediaLibraryClient from './MediaLibraryClient';

export const metadata = {
  title: 'Media Library | Admin',
};

export default async function AdminMediaPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'admin') {
    redirect('/admin/login');
  }

  return (
    <main style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, margin: 0 }}>Media Library</h1>
        <p style={{ color: '#64748b', marginTop: 6, fontSize: '.9rem' }}>
          Upload images and videos to Cloudflare R2. Files go directly from your browser to storage — fast, no server bottleneck.
        </p>
      </div>
      <MediaLibraryClient />
    </main>
  );
}