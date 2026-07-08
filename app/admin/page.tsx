import React from 'react';
import { redirect } from 'next/navigation';
import { checkAdminSession } from '@/lib/auth';
import AdminDashboardClient from '@/components/AdminDashboardClient';

// Force dynamic execution to check cookies on every request
export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const isAdmin = await checkAdminSession();
  
  if (!isAdmin) {
    redirect('/admin/login');
  }

  return <AdminDashboardClient />;
}
