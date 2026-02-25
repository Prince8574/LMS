'use client';

import AuthenticatedLayout from '../components/AuthenticatedLayout';
import MediaLibrary from '../components/MediaLibrary';
import '../styles/media.css';

export default function MediaPage() {
  return (
    <AuthenticatedLayout>
      <div className="media-container">
        <main className="media-main">
          <MediaLibrary />
        </main>
      </div>
    </AuthenticatedLayout>
  );
}
