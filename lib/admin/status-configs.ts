export const ADMIN_STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  // KYC / Verification
  NOT_SUBMITTED: { label: "Non soumis",     cls: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  PENDING:       { label: "En attente",     cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  VERIFIED:      { label: "Vérifié",        cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  REJECTED:      { label: "Refusé",         cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  // Company
  PENDING_EMAIL: { label: "Email en attente", cls: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  PENDING_DOCS:  { label: "Docs manquants",   cls: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  UNDER_REVIEW:  { label: "En révision",      cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  SUSPENDED:     { label: "Suspendu(e)",      cls: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  // Jobs
  PUBLISHED:     { label: "Publié",          cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  DRAFT:         { label: "Brouillon",       cls: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  // Reports
  REVIEWED:      { label: "Traité",          cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  DISMISSED:     { label: "Ignoré",          cls: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  // Users
  ACTIVE:        { label: "Actif",           cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  BANNED:        { label: "Banni",           cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  // Subscriptions
  TRIALING:      { label: "Essai",           cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  CANCELLED:     { label: "Annulé",          cls: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  PAST_DUE:      { label: "En retard",       cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  // Invoices
  PAID:          { label: "Payée",           cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  FAILED:        { label: "Échouée",         cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

export const ROLE_BADGE_CONFIG: Record<string, { label: string; cls: string }> = {
  CANDIDATE:      { label: "Candidat",    cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  COMPANY_MEMBER: { label: "Recruteur",   cls: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  ADMIN:          { label: "Admin",       cls: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  SUPER_ADMIN:    { label: "Super Admin", cls: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

export const ADMIN_PAGE_SIZE = 25;
