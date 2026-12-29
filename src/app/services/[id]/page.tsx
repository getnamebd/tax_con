
import React, { Suspense } from 'react';

import ServicesHero from '@/src/components/services/ServicesHero';
import Navbar from '@/src/components/layout/Navbar';
import { getHomePageData } from '@/src/services/homeService';
import SupportedSoftwareSection from '@/src/components/home/SupportedSoftwareSection';
import Footer from '@/src/components/layout/Footer';

interface ServiceDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps) {
  const { id } = await params;

  return {
    title: `Service ${id} | firstserve Global`,
    description:
      'Preparation and filing of your annual Limited Company Accounts with Companies House and Corporation Tax return.',
  };
}

async function ServiceDetailContent({
  params,
}: ServiceDetailPageProps) {
  const { id } = await params;

  const data = await getHomePageData();

  return (
    <main
      className="min-h-screen w-full bg-[#F7F9FC]"
      data-service-id={id}
    >
      <Navbar
        links={data.navLinks}
        contact={data.contact}
      />

      {/* Dynamic Service Details */}
      <ServicesHero
        serviceId={id}
        whatsappNumber=""
      />

      <SupportedSoftwareSection />

      <Footer />
    </main>
  );
}

export default function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#F7F9FC] flex items-center justify-center text-slate-500 text-sm">
          Loading service...
        </div>
      }
    >
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}
