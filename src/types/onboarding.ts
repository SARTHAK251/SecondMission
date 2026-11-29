/**
 * TypeScript types for SecondMission Veteran Onboarding & Profiles
 * Based on the existing public.veteran_profiles table schema in Supabase
 */

export interface VeteranProfile {
  user_id: string;
  full_name: string;
  phone: string;
  location: string;
  years_of_service: number;
  service_category: string;
  responsibilities: string;
  highest_qualification: string;
  certifications: string[];
  preferred_industries: string[];
  preferred_roles: string[];
  preferred_location: string;
  onboarding_completed: boolean;
  created_at?: string;
  updated_at?: string;
}

export type OnboardingFormData = Omit<
  VeteranProfile,
  "user_id" | "created_at" | "updated_at"
>;

export const INITIAL_ONBOARDING_DATA: OnboardingFormData = {
  full_name: "",
  phone: "",
  location: "",
  years_of_service: 4,
  service_category: "",
  responsibilities: "",
  highest_qualification: "",
  certifications: [],
  preferred_industries: [],
  preferred_roles: [],
  preferred_location: "",
  onboarding_completed: false,
};

export const SERVICE_CATEGORIES = [
  "Operations, Logistics & Supply Chain",
  "Communications, IT & Cybersecurity",
  "Aviation & Aerospace Operations",
  "Engineering, Maintenance & Ordnance",
  "Healthcare, Medical & Trauma Care",
  "Security, Law Enforcement & Intelligence",
  "Combat Arms & Tactical Field Operations",
  "Executive Leadership & Personnel Administration",
  "Other Military Specialization",
];

export const EDUCATION_QUALIFICATIONS = [
  "High School Diploma / GED",
  "Military Specialized Technical Academy",
  "Associate's Degree / Technical Diploma",
  "Bachelor's Degree",
  "Master's Degree",
  "Doctoral / Professional Degree (JD, MD, PhD)",
];

export const POPULAR_CERTIFICATIONS = [
  "CompTIA Security+",
  "CompTIA Network+",
  "PMP (Project Management Professional)",
  "Lean Six Sigma Green/Black Belt",
  "OSHA 30",
  "AWS Certified Solutions Architect",
  "CISSP",
  "CDL-A Commercial Driver",
  "Emergency Medical Technician (EMT)",
  "Scrum Master (CSM)",
];

export const POPULAR_INDUSTRIES = [
  "Technology & Software",
  "Defense & Aerospace",
  "Logistics & Supply Chain",
  "Healthcare & Life Sciences",
  "Financial Services & Banking",
  "Energy, Utilities & Renewables",
  "Government & Public Sector",
  "Consulting & Professional Services",
  "Advanced Manufacturing",
];

export const POPULAR_ROLES = [
  "Operations Manager",
  "Project / Program Manager",
  "Logistics & Supply Chain Analyst",
  "Systems / Network Engineer",
  "Cybersecurity Analyst",
  "Facilities & Maintenance Lead",
  "Risk Management Specialist",
  "Team & Training Coordinator",
  "Data / Business Analyst",
];
