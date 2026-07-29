"use client";

import { useState, useRef } from "react";
import { Upload, CheckCircle2, Loader2, AlertCircle, FileText, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { uploadCompanyDocument } from "@/actions/companies";
import { v4 as uuidv4 } from "uuid";

interface DocConfig {
  type: "RCCM" | "NIU" | "CNI_PASSEPORT" | "STATUTS" | "AUTRE";
  label: string;
  required: boolean;
}

interface DocumentUploadProps {
  companyId: string;
  companyType: string;
  onAllUploaded?: () => void;
}

type UploadStatus = "idle" | "uploading" | "success" | "error";

function getDocConfigs(companyType: string): DocConfig[] {
  if (companyType === "FREELANCE") {
    return [{ type: "CNI_PASSEPORT", label: "CNI ou Passeport", required: true }];
  }
  return [
    { type: "RCCM", label: "Registre de Commerce (RCCM)", required: true },
    { type: "NIU", label: "Numéro d'Identification Unique (NIU)", required: false },
    { type: "STATUTS", label: "Statuts de la société", required: false },
  ];
}

export function DocumentUpload({ companyId, companyType, onAllUploaded }: DocumentUploadProps) {
  const supabase = createSupabaseBrowserClient();
  const docs = getDocConfigs(companyType);

  const [statuses, setStatuses] = useState<Record<string, UploadStatus>>({});
  const [fileNames, setFileNames] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const requiredDone = docs.filter((d) => d.required).every((d) => statuses[d.type] === "success");

  function setStatus(type: string, s: UploadStatus) {
    setStatuses((p) => ({ ...p, [type]: s }));
  }

  function setError(type: string, msg: string) {
    setErrors((p) => ({ ...p, [type]: msg }));
  }

  async function handleFile(doc: DocConfig, file: File) {
    if (file.size > 10 * 1024 * 1024) {
      setError(doc.type, "Fichier trop volumineux (max 10 Mo)");
      return;
    }
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type)) {
      setError(doc.type, "Format non supporté (PDF, JPG, PNG)");
      return;
    }

    setErrors((p) => { const n = { ...p }; delete n[doc.type]; return n; });
    setStatus(doc.type, "uploading");
    setFileNames((p) => ({ ...p, [doc.type]: file.name }));

    const ext = file.name.split(".").pop() ?? "pdf";
    const filePath = `companies/${companyId}/${doc.type}/${uuidv4()}.${ext}`;

    const { data, error } = await supabase.storage
      .from("kyc-docs")
      .upload(filePath, file, { contentType: file.type, upsert: true });

    if (error) {
      setStatus(doc.type, "error");
      setError(doc.type, "Erreur d'upload. Réessayez.");
      return;
    }

    const { data: urlData } = supabase.storage.from("kyc-docs").getPublicUrl(data.path);

    const result = await uploadCompanyDocument(
      companyId,
      doc.type,
      urlData.publicUrl,
      data.path,
      file.name
    );

    if (!result.success) {
      setStatus(doc.type, "error");
      setError(doc.type, result.error ?? "Erreur serveur");
      return;
    }

    setStatus(doc.type, "success");

    const allReqDone = docs
      .filter((d) => d.required)
      .every((d) => d.type === doc.type ? true : statuses[d.type] === "success");

    if (allReqDone && onAllUploaded) onAllUploaded();
  }

  return (
    <div className="space-y-3">
      {docs.map((doc) => {
        const status = statuses[doc.type] ?? "idle";
        const err = errors[doc.type];
        const fname = fileNames[doc.type];

        return (
          <div
            key={doc.type}
            className={`flex items-center justify-between rounded-lg border p-4 transition ${
              status === "success"
                ? "border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20"
                : status === "error"
                ? "border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20"
                : "bg-card hover:bg-muted/20"
            }`}
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className={`mt-0.5 shrink-0 ${status === "success" ? "text-green-500" : status === "error" ? "text-red-500" : "text-muted-foreground"}`}>
                {status === "success" ? <CheckCircle2 size={18} /> : status === "error" ? <AlertCircle size={18} /> : <FileText size={18} />}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  {doc.label}
                  {doc.required && <span className="ml-1 text-xs text-red-500">*</span>}
                </p>
                {fname && status !== "error" ? (
                  <p className="text-xs text-muted-foreground truncate">{fname}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">PDF, JPG, PNG — max 10 Mo</p>
                )}
                {err && <p className="text-xs text-red-500 mt-0.5">{err}</p>}
              </div>
            </div>

            <div className="ml-4 shrink-0">
              {status === "uploading" ? (
                <Loader2 size={18} className="text-accent animate-spin" />
              ) : status === "success" ? (
                <button
                  type="button"
                  onClick={() => { setStatus(doc.type, "idle"); setFileNames((p) => { const n = { ...p }; delete n[doc.type]; return n; }); }}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  <X size={12} /> Changer
                </button>
              ) : (
                <label className="cursor-pointer px-3 py-1.5 rounded-md bg-accent text-accent-foreground text-xs font-medium hover:bg-accent/90 transition flex items-center gap-1.5">
                  <Upload size={13} />
                  Choisir
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                    ref={(el) => { inputRefs.current[doc.type] = el; }}
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(doc, f); }}
                  />
                </label>
              )}
            </div>
          </div>
        );
      })}

      {requiredDone && (
        <div className="mt-2 px-4 py-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 text-sm text-green-700 dark:text-green-400 flex items-center gap-2">
          <CheckCircle2 size={16} />
          Documents obligatoires téléversés — votre demande est en cours d'examen.
        </div>
      )}
    </div>
  );
}
