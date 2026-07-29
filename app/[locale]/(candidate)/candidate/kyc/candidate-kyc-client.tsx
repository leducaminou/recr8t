"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, CheckCircle2, Loader2, X, FileText } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadKycDocument } from "@/actions/candidates";
import { v4 as uuidv4 } from "uuid";

const KYC_DOCS = [
  { type: "CNI_PASSEPORT", label: "CNI ou Passeport", hint: "Recto-verso, lisible, non expiré" },
];

type UploadStatus = "idle" | "uploading" | "success" | "error";

interface Props {
  candidateId: string;
  existingDocs: { type: string; status: string; fileName: string }[];
}

export function CandidateKycClient({ candidateId, existingDocs }: Props) {
  const router = useRouter();
  const [statuses, setStatuses] = useState<Record<string, UploadStatus>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const refs = useRef<Record<string, HTMLInputElement | null>>({});

  async function handleFile(type: string, file: File) {
    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      setErrors((p) => ({ ...p, [type]: "Format non supporté (JPG, PNG, PDF)" }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((p) => ({ ...p, [type]: "Taille max 10 Mo" }));
      return;
    }

    setStatuses((p) => ({ ...p, [type]: "uploading" }));
    setErrors((p) => ({ ...p, [type]: "" }));

    const supabase = createSupabaseBrowserClient();
    const ext = file.name.split(".").pop() ?? "jpg";
    const uuid = uuidv4();
    const path = `kyc-docs/candidates/${candidateId}/${type}/${uuid}.${ext}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("kyc-docs")
      .upload(path, file, { contentType: file.type });

    if (uploadError) {
      setStatuses((p) => ({ ...p, [type]: "error" }));
      setErrors((p) => ({ ...p, [type]: "Erreur : " + uploadError.message }));
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from("kyc-docs").getPublicUrl(path);

    const result = await uploadKycDocument(type, publicUrl, path, file.name);
    if (result.success) {
      setStatuses((p) => ({ ...p, [type]: "success" }));
      router.refresh();
    } else {
      setStatuses((p) => ({ ...p, [type]: "error" }));
      setErrors((p) => ({ ...p, [type]: result.error ?? "Erreur" }));
    }
  }

  return (
    <div className="space-y-4">
      {KYC_DOCS.map((doc) => {
        const existing = existingDocs.find((d) => d.type === doc.type);
        const status = statuses[doc.type] ?? "idle";

        return (
          <div key={doc.type} className="rounded-xl border bg-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-foreground text-sm">{doc.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{doc.hint}</p>
                {existing && status === "idle" && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <FileText size={13} className="text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{existing.fileName}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${existing.status === "PENDING" ? "bg-yellow-100 text-yellow-700" : existing.status === "APPROVED" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {existing.status === "PENDING" ? "En attente" : existing.status === "APPROVED" ? "Approuvé" : "Refusé"}
                    </span>
                  </div>
                )}
              </div>

              <div className="shrink-0">
                {status === "uploading" ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 size={16} className="animate-spin" />
                    Upload...
                  </div>
                ) : status === "success" ? (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle2 size={16} />
                    Soumis
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => refs.current[doc.type]?.click()}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed text-sm text-muted-foreground hover:text-foreground hover:border-accent transition"
                    >
                      <Upload size={14} />
                      {existing ? "Remplacer" : "Téléverser"}
                    </button>
                    <input
                      ref={(el) => { refs.current[doc.type] = el; }}
                      type="file"
                      accept="image/jpeg,image/png,application/pdf"
                      className="hidden"
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(doc.type, f); }}
                    />
                  </>
                )}
              </div>
            </div>

            {errors[doc.type] && (
              <div className="flex items-center gap-2 mt-3 text-xs text-red-600">
                <X size={12} />
                {errors[doc.type]}
              </div>
            )}
          </div>
        );
      })}

      <div className="rounded-xl border border-muted bg-muted/20 p-4 text-sm text-muted-foreground">
        <strong className="text-foreground">À savoir :</strong> Vos documents sont stockés de manière sécurisée et ne sont jamais partagés avec les recruteurs. Ils servent uniquement à vérifier votre identité.
      </div>
    </div>
  );
}
