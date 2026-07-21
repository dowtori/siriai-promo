import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lookupCompany } from "@/lib/codes";
import { getSegmentForCompany } from "@/lib/segments";
import ExperienceShell from "@/components/ExperienceShell";

type Params = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { code } = await params;
  const company = lookupCompany(decodeURIComponent(code));
  if (!company) return { title: "SiriAI" };
  return {
    title: `${company.brand} · SiriAI Creator Intelligence`,
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: Params) {
  const { code } = await params;
  const company = lookupCompany(decodeURIComponent(code));
  if (!company) notFound();

  const segment = getSegmentForCompany(company);
  return <ExperienceShell segment={segment} company={company} />;
}
