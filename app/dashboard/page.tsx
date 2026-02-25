'use client';

import AuthenticatedLayout from '../components/AuthenticatedLayout';
import Dashboard from '../components/Dashboard';
import '../styles/dashboard.css';

export default function DashboardPage() {
  return (
    <AuthenticatedLayout>
      <div className="dashboard-container">
        <main className="dashboard-main">
          <Dashboard />
        </main>
      </div>
    </AuthenticatedLayout>
  );
}
