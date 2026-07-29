"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { DocumentUpload } from "@/components/company/document-upload";

interface ExistingDoc {
  type: string;
  fileName: string;
  status: string;
}

interface Props {
  companyId: string;
  companyType: string;
  locale: string;
  existingDocs: ExistingDoc[];
}

export function DocumentUploadWrapper({ companyId, companyType, locale, existingDocs }: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  function handleAllUploaded() {
    setTimeout(() => {
      startTransition(() => router.push(`/${locale}/company/onboarding/pending`));
    }, 1500);
  }

  return (
    <DocumentUpload
      companyId={companyId}
      companyType={companyType}
      onAllUploaded={handleAllUploaded}
    />
  );
}
