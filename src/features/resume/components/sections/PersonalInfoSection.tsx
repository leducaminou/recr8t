"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSectionForm } from "../../hooks/useSectionForm";
import type { PersonalInfoData } from "../../types/section-data";
import type { SectionFormProps } from "./index";

export function PersonalInfoSection({ sectionType, instanceIndex, data }: SectionFormProps) {
  const t = useTranslations("builder.personalInfo");
  const { data: form, update } = useSectionForm<PersonalInfoData>(
    sectionType,
    instanceIndex,
    data as PersonalInfoData
  );

  return (
    <div className="space-y-3 pt-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">{t("firstName")}</Label>
          <Input
            value={form.firstName}
            onChange={(e) => update({ firstName: e.target.value })}
            placeholder={t("firstNamePlaceholder")}
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">{t("lastName")}</Label>
          <Input
            value={form.lastName}
            onChange={(e) => update({ lastName: e.target.value })}
            placeholder={t("lastNamePlaceholder")}
            className="h-8 text-sm"
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">{t("title")}</Label>
        <Input
          value={form.title}
          onChange={(e) => update({ title: e.target.value })}
          placeholder={t("titlePlaceholder")}
          className="h-8 text-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">{t("email")}</Label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => update({ email: e.target.value })}
            placeholder="email@example.com"
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">{t("phone")}</Label>
          <Input
            value={form.phone}
            onChange={(e) => update({ phone: e.target.value })}
            placeholder="+33 6 00 00 00 00"
            className="h-8 text-sm"
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">{t("location")}</Label>
        <Input
          value={form.location}
          onChange={(e) => update({ location: e.target.value })}
          placeholder="Paris, France"
          className="h-8 text-sm"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">{t("linkedin")}</Label>
        <Input
          value={form.linkedin}
          onChange={(e) => update({ linkedin: e.target.value })}
          placeholder="https://linkedin.com/in/..."
          className="h-8 text-sm"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">{t("website")}</Label>
          <Input
            value={form.website}
            onChange={(e) => update({ website: e.target.value })}
            placeholder="https://..."
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">{t("github")}</Label>
          <Input
            value={form.github}
            onChange={(e) => update({ github: e.target.value })}
            placeholder="https://github.com/..."
            className="h-8 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
