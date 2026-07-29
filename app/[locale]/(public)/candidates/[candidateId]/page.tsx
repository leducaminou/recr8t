import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ locale: string; candidateId: string }>;
}

export default async function CandidateProfileRedirect({ params }: Props) {
  const { locale, candidateId } = await params;
  redirect(`/${locale}/candidate/public/${candidateId}`);
}
