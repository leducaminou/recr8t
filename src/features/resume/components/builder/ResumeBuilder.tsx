"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Palette, List } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ResumeVersion, ResumeSection } from "@/app/generated/prisma";
import { BuilderProvider } from "./BuilderContext";
import { BuilderTopBar } from "./BuilderTopBar";
import { SectionNav } from "./SectionNav";
import { ThemePicker } from "./ThemePicker";
import { BuilderPreviewPanel } from "./BuilderPreviewPanel";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Props {
  resume: ResumeVersion & { sections: ResumeSection[] };
}

export function ResumeBuilder({ resume }: Props) {
  const t = useTranslations("builder");
  const [sidebarTab, setSidebarTab] = useState<"sections" | "theme">("sections");
  const [previewVisible, setPreviewVisible] = useState(true);

  return (
    <BuilderProvider resume={resume}>
      <div className="flex h-screen flex-col overflow-hidden bg-background">
        <BuilderTopBar
          onPreviewToggle={() => setPreviewVisible((v) => !v)}
          isPreviewVisible={previewVisible}
        />

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <aside className="flex w-[340px] shrink-0 flex-col border-r bg-background">
            {/* Sidebar tabs */}
            <div className="border-b px-4 py-2">
              <Tabs value={sidebarTab} onValueChange={(v) => setSidebarTab(v as typeof sidebarTab)}>
                <TabsList className="h-8 w-full">
                  <TabsTrigger value="sections" className="flex-1 text-xs gap-1.5">
                    <List className="h-3.5 w-3.5" />
                    {t("sidebar.sections")}
                  </TabsTrigger>
                  <TabsTrigger value="theme" className="flex-1 text-xs gap-1.5">
                    <Palette className="h-3.5 w-3.5" />
                    {t("sidebar.theme")}
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="flex-1 overflow-hidden">
              {sidebarTab === "sections" ? <SectionNav /> : <ThemePicker />}
            </div>
          </aside>

          {/* Preview panel */}
          <main
            className={cn(
              "flex-1 overflow-hidden transition-all duration-200",
              !previewVisible && "hidden"
            )}
          >
            <BuilderPreviewPanel />
          </main>
        </div>
      </div>
    </BuilderProvider>
  );
}
