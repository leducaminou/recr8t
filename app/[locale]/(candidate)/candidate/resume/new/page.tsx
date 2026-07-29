"use client";

import { useRouter, useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "react-toastify";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CV_TEMPLATES, type CvTemplateKey } from "@/src/features/resume/lib/cv-config";
import { createDraftResume } from "@/src/features/resume/actions/resume.actions";
import { cn } from "@/lib/utils";

const TEMPLATE_PREVIEWS: Record<CvTemplateKey, { label: string; description: string; preview: string }> = {
  classic: { label: "Classique", description: "Sobre et professionnel, idéal pour tous secteurs", preview: "bg-white border-l-4 border-gray-800" },
  contemporary: { label: "Contemporain", description: "Moderne et dynamique, pour profils tech et créatifs", preview: "bg-white border-l-4 border-blue-600" },
  executive: { label: "Exécutif", description: "Élégant et raffiné, pour postes de direction", preview: "bg-white border-l-4 border-neutral-700" },
};

export default function NewResumePage() {
  const t = useTranslations("builder");
  const router = useRouter();
  const { locale } = useParams<{ locale: string }>();
  const [selected, setSelected] = useState<CvTemplateKey>("classic");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    const result = await createDraftResume(selected);
    if (result.success) {
      router.push(`/${locale}/candidate/resume/${result.data.id}/edit`);
    } else {
      setLoading(false);
      toast.error(result.error);
    }
  };

  return (
    <div className="container max-w-3xl py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">{t("new.title")}</h1>
        <p className="text-muted-foreground text-sm mt-1">{t("new.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
        {CV_TEMPLATES.map((key) => {
          const { label, description, preview } = TEMPLATE_PREVIEWS[key];
          return (
            <button
              key={key}
              onClick={() => setSelected(key)}
              className={cn(
                "relative rounded-xl border-2 p-5 text-left transition-all hover:shadow-md",
                selected === key ? "border-primary bg-primary/5" : "border-muted bg-card"
              )}
            >
              {selected === key && (
                <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-3 w-3" />
                </div>
              )}
              {/* Mini preview */}
              <div className={cn("h-28 rounded-lg mb-3", preview)} />
              <p className="font-semibold text-sm">{label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button variant="outline" onClick={() => router.back()} disabled={loading}>
          {t("new.cancel")}
        </Button>
        <Button onClick={handleCreate} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {t("new.create")}
        </Button>
      </div>
    </div>
  );
}
