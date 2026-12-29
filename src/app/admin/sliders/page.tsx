import React from 'react';
import SlidersManager from '@/src/components/admin/SlidersManager';
import AdminShell from "@/src/components/admin/AdminShell";

export const metadata = {
  title: 'Sliders Management | firstserve Global Admin',
  description: 'Add, edit, delete, and manage homepage banner sliders.',
};

export default function SlidersPage() {
  return (
    <AdminShell title="Sliders">
      <SlidersManager />
    </AdminShell>
  );
}