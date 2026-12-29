import React from "react";
import { getHomePageData } from "@/src/services/homeService";
import Navbar from "@/src/components/layout/Navbar";
import HeroSection from "@/src/components/home/HeroSection";
import StatsBar from "@/src/components/home/StatsBar";
import PricingPlansSection from "@/src/components/home/PricingPlansSection";
import PayAsYouGoSection from "@/src/components/home/PayAsYouGoSection";
import TrainingProgramsSection from "@/src/components/home/TrainingProgramsSection";
import SupportedSoftwareSection from "@/src/components/home/SupportedSoftwareSection";
import OutsourcedServicesPage from "@/src/components/home/OutsourcedServicesPage";
import Footer from "@/src/components/layout/Footer";

export default async function HomePage() {
  const data = await getHomePageData();

  return (
    <main className="min-h-screen bg-white text-[#033163]">
      <Navbar links={data.navLinks} contact={data.contact} />
      <HeroSection />
      <StatsBar />
      <OutsourcedServicesPage/>
      <PricingPlansSection />
      <PayAsYouGoSection />

      <TrainingProgramsSection />
      <SupportedSoftwareSection />

      <Footer />
    </main>
  );
}