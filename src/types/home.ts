export interface NavLinkItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface SiteContact {
  phone: string;
  email: string;
}

export interface HeroPriceCard {
  id: string;
  label: string;
  price: string;
  duration: string;
}

export interface HeroData {
  badges: string[];
  title: string;
  subtitle: string;
  highlights: string[];
  priceCards: HeroPriceCard[];
  imageUrl: string[];
  floatingNote: string;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  icon: "award" | "clipboard" | "users" | "trending";
}

export interface RoleCardItem {
  id: string;
  title: string;
  description: string;
  icon: "calculator" | "book" | "wallet" | "file" | "user" | "headset";
}

export interface DedicatedPackageData {
  eyebrow: string;
  title: string;
  subtitle: string;
  tagline: string;
  hours: string;
  hoursLabel: string;
  priceNote: string;
  ctaLabel: string;
  roles: RoleCardItem[];
}

export interface PricingPlanItem {
  id: string;
  name: string;
  price: string;
  period: string;
  features: string[];
  ctaLabel: string;
  variant: "basic" | "growth" | "enterprise";
  badge?: string;
}

export interface HourlyServiceItem {
  id: string;
  title: string;
  price: string;
  unit: string;
  icon: "library" | "fileText" | "calculator" | "users" | "barChart" | "penTool" | "graduationCap";
}

export interface TrainingProgramItem {
  id: string;
  title: string;
  description: string;
  duration?: string;
  ctaLabel: string;
}

export interface SoftwareItem {
  id: string;
  name: string;
  color: string;
  style?: "circle" | "text" | "badge";
}

export interface HomePageData {
  navLinks: NavLinkItem[];
  contact: SiteContact;
  hero: HeroData;
  stats: StatItem[];
  dedicatedPackage: DedicatedPackageData;
  pricingPlans: PricingPlanItem[];
  hourlyServices: HourlyServiceItem[];
  trainingPrograms: TrainingProgramItem[];
  supportedSoftware: SoftwareItem[];
}