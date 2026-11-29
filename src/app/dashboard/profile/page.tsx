import React from "react";
import Link from "next/link";
import { ArrowRight, Pencil } from "lucide-react";
import { getDashboardContext } from "@/lib/dashboard/getDashboardContext";

function ProfileValue({ value }: { value?: string | number | null }) {
  return (
    <p className="text-sm leading-relaxed text-[#344536]">
      {value === undefined || value === null || value === ""
        ? "Not provided"
        : value}
    </p>
  );
}

function ProfileGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border bg-white p-5 sm:p-6" style={{ borderColor: "#E8EAE6" }}>
      <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#344536]">
        {title}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function ProfileField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1 text-[11px] font-medium text-[#747B73]">{label}</p>
      {children}
    </div>
  );
}

export default async function ProfilePage() {
  const { profile } = await getDashboardContext();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#344536]">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-[#747B73]">
            Your service background, experience, education, and career preferences.
          </p>
        </div>
        <Link
          href="/onboarding?edit=true"
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg px-4 py-2.5 text-xs font-bold text-white"
          style={{ backgroundColor: "#344536" }}
        >
          <Pencil size={14} />
          {profile ? "Edit Profile" : "Complete Profile"}
        </Link>
      </div>

      {!profile && (
        <div className="rounded-xl border border-[#D6DCD2] bg-[#F5F6F3] p-4 text-sm text-[#344536]">
          Your profile has not been completed yet. Add your information to unlock
          personalized career tools.
        </div>
      )}

      <ProfileGroup title="Personal Details">
        <ProfileField label="Full name">
          <ProfileValue value={profile?.full_name} />
        </ProfileField>
        <ProfileField label="Phone">
          <ProfileValue value={profile?.phone} />
        </ProfileField>
        <ProfileField label="Current location">
          <ProfileValue value={profile?.location} />
        </ProfileField>
      </ProfileGroup>

      <ProfileGroup title="Military Service & Experience">
        <ProfileField label="Service branch / category">
          <ProfileValue value={profile?.service_category} />
        </ProfileField>
        <ProfileField label="Years of service">
          <ProfileValue value={profile?.years_of_service} />
        </ProfileField>
        <ProfileField label="Rank">
          <ProfileValue value={profile?.rank_level} />
        </ProfileField>
        <ProfileField label="Military role">
          <ProfileValue value={profile?.military_role_title} />
        </ProfileField>
        <div className="sm:col-span-2">
          <ProfileField label="Experience and responsibilities">
            <ProfileValue value={profile?.responsibilities} />
          </ProfileField>
        </div>
      </ProfileGroup>

      <ProfileGroup title="Education & Certifications">
        <ProfileField label="Highest qualification">
          <ProfileValue value={profile?.highest_qualification} />
        </ProfileField>
        <ProfileField label="Certifications">
          <p className="text-sm leading-relaxed text-[#344536]">
            {profile?.certifications?.length
              ? profile.certifications.join(", ")
              : "None provided"}
          </p>
        </ProfileField>
      </ProfileGroup>

      <ProfileGroup title="Career Preferences">
        <ProfileField label="Preferred roles">
          <p className="text-sm leading-relaxed text-[#344536]">
            {profile?.preferred_roles?.length
              ? profile.preferred_roles.join(", ")
              : "None provided"}
          </p>
        </ProfileField>
        <ProfileField label="Preferred industries">
          <p className="text-sm leading-relaxed text-[#344536]">
            {profile?.preferred_industries?.length
              ? profile.preferred_industries.join(", ")
              : "None provided"}
          </p>
        </ProfileField>
        <ProfileField label="Preferred location">
          <ProfileValue value={profile?.preferred_location} />
        </ProfileField>
      </ProfileGroup>

      <Link
        href="/onboarding?edit=true"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#344536] hover:underline"
      >
        Update your profile details
        <ArrowRight size={13} />
      </Link>
    </div>
  );
}
