import { PrismaClient, UserRole, CompanyType, CompanySize, CompanyStatus } from "../app/generated/prisma";
import slugify from "slugify";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function slug(str: string) {
  return slugify(str, { lower: true, strict: true });
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTORS (18)
// ─────────────────────────────────────────────────────────────────────────────
const SECTORS = [
  { name: "Technologie & Numérique", icon: "💻" },
  { name: "Finance & Banque", icon: "🏦" },
  { name: "Santé & Médical", icon: "🏥" },
  { name: "Éducation & Formation", icon: "🎓" },
  { name: "Commerce & Distribution", icon: "🛒" },
  { name: "BTP & Immobilier", icon: "🏗️" },
  { name: "Agriculture & Agroalimentaire", icon: "🌾" },
  { name: "Énergie & Mines", icon: "⚡" },
  { name: "Transport & Logistique", icon: "🚛" },
  { name: "Télécommunications", icon: "📡" },
  { name: "Hôtellerie & Tourisme", icon: "🏨" },
  { name: "Médias & Communication", icon: "📺" },
  { name: "Industrie & Production", icon: "🏭" },
  { name: "ONG & Humanitaire", icon: "🌍" },
  { name: "Juridique & Conseil", icon: "⚖️" },
  { name: "Ressources Humaines", icon: "👥" },
  { name: "Art & Culture", icon: "🎨" },
  { name: "Autre", icon: "📋" },
];

// ─────────────────────────────────────────────────────────────────────────────
// JOB CATEGORIES (~80 répartis par secteur)
// ─────────────────────────────────────────────────────────────────────────────
const JOB_CATEGORIES: { name: string; sector: string }[] = [
  // Technologie & Numérique
  { name: "Développement Web", sector: "Technologie & Numérique" },
  { name: "Développement Mobile", sector: "Technologie & Numérique" },
  { name: "Data Science & IA", sector: "Technologie & Numérique" },
  { name: "Cybersécurité", sector: "Technologie & Numérique" },
  { name: "DevOps & Cloud", sector: "Technologie & Numérique" },
  { name: "Systèmes & Réseaux", sector: "Technologie & Numérique" },
  { name: "Product Management", sector: "Technologie & Numérique" },
  { name: "UX/UI Design", sector: "Technologie & Numérique" },
  { name: "QA & Tests", sector: "Technologie & Numérique" },
  { name: "Support Informatique", sector: "Technologie & Numérique" },

  // Finance & Banque
  { name: "Comptabilité & Audit", sector: "Finance & Banque" },
  { name: "Finance d'entreprise", sector: "Finance & Banque" },
  { name: "Banque & Crédit", sector: "Finance & Banque" },
  { name: "Assurance", sector: "Finance & Banque" },
  { name: "Contrôle de gestion", sector: "Finance & Banque" },
  { name: "Trésorerie & Cash Management", sector: "Finance & Banque" },
  { name: "Microfinance", sector: "Finance & Banque" },

  // Santé & Médical
  { name: "Médecine Générale", sector: "Santé & Médical" },
  { name: "Spécialités médicales", sector: "Santé & Médical" },
  { name: "Pharmacie", sector: "Santé & Médical" },
  { name: "Soins infirmiers", sector: "Santé & Médical" },
  { name: "Santé publique", sector: "Santé & Médical" },
  { name: "Laboratoire médical", sector: "Santé & Médical" },
  { name: "Imagerie médicale", sector: "Santé & Médical" },

  // Éducation & Formation
  { name: "Enseignement primaire & secondaire", sector: "Éducation & Formation" },
  { name: "Enseignement supérieur", sector: "Éducation & Formation" },
  { name: "Formation professionnelle", sector: "Éducation & Formation" },
  { name: "E-learning & EdTech", sector: "Éducation & Formation" },

  // Commerce & Distribution
  { name: "Vente & Commerce", sector: "Commerce & Distribution" },
  { name: "Marketing & Communication", sector: "Commerce & Distribution" },
  { name: "Import / Export", sector: "Commerce & Distribution" },
  { name: "Grande distribution", sector: "Commerce & Distribution" },
  { name: "E-commerce", sector: "Commerce & Distribution" },
  { name: "Achats & Approvisionnement", sector: "Commerce & Distribution" },

  // BTP & Immobilier
  { name: "Architecture", sector: "BTP & Immobilier" },
  { name: "Génie civil", sector: "BTP & Immobilier" },
  { name: "Génie électrique", sector: "BTP & Immobilier" },
  { name: "Génie mécanique", sector: "BTP & Immobilier" },
  { name: "Topographie & Géomatique", sector: "BTP & Immobilier" },
  { name: "Immobilier & Foncier", sector: "BTP & Immobilier" },

  // Agriculture & Agroalimentaire
  { name: "Agronomie", sector: "Agriculture & Agroalimentaire" },
  { name: "Élevage & Vétérinaire", sector: "Agriculture & Agroalimentaire" },
  { name: "Agro-industrie", sector: "Agriculture & Agroalimentaire" },
  { name: "Sylviculture & Environnement", sector: "Agriculture & Agroalimentaire" },

  // Énergie & Mines
  { name: "Pétrole & Gaz", sector: "Énergie & Mines" },
  { name: "Énergie renouvelable", sector: "Énergie & Mines" },
  { name: "Géologie & Mines", sector: "Énergie & Mines" },
  { name: "Électricité & Distribution", sector: "Énergie & Mines" },

  // Transport & Logistique
  { name: "Supply Chain", sector: "Transport & Logistique" },
  { name: "Transport routier", sector: "Transport & Logistique" },
  { name: "Transport aérien & maritime", sector: "Transport & Logistique" },
  { name: "Entreposage & Gestion des stocks", sector: "Transport & Logistique" },
  { name: "Douane & Commerce international", sector: "Transport & Logistique" },

  // Télécommunications
  { name: "Télécom & Réseaux mobiles", sector: "Télécommunications" },
  { name: "Fibre optique & Internet", sector: "Télécommunications" },
  { name: "Ingénierie télécom", sector: "Télécommunications" },

  // Hôtellerie & Tourisme
  { name: "Hôtellerie & Restauration", sector: "Hôtellerie & Tourisme" },
  { name: "Tourisme & Voyage", sector: "Hôtellerie & Tourisme" },
  { name: "Événementiel", sector: "Hôtellerie & Tourisme" },

  // Médias & Communication
  { name: "Journalisme", sector: "Médias & Communication" },
  { name: "Relations publiques", sector: "Médias & Communication" },
  { name: "Production audiovisuelle", sector: "Médias & Communication" },
  { name: "Réseaux sociaux & Influence", sector: "Médias & Communication" },

  // Industrie & Production
  { name: "Maintenance industrielle", sector: "Industrie & Production" },
  { name: "Qualité & HSE", sector: "Industrie & Production" },
  { name: "Production & Fabrication", sector: "Industrie & Production" },
  { name: "Chimie & Matériaux", sector: "Industrie & Production" },

  // ONG & Humanitaire
  { name: "Développement international", sector: "ONG & Humanitaire" },
  { name: "Coordination de projets humanitaires", sector: "ONG & Humanitaire" },
  { name: "Suivi-évaluation (M&E)", sector: "ONG & Humanitaire" },
  { name: "Fundraising & Plaidoyer", sector: "ONG & Humanitaire" },

  // Juridique & Conseil
  { name: "Droit des affaires", sector: "Juridique & Conseil" },
  { name: "Conseil en management", sector: "Juridique & Conseil" },
  { name: "Audit & Compliance", sector: "Juridique & Conseil" },

  // Ressources Humaines
  { name: "Recrutement", sector: "Ressources Humaines" },
  { name: "Formation & Développement RH", sector: "Ressources Humaines" },
  { name: "Paie & Administration du personnel", sector: "Ressources Humaines" },

  // Art & Culture
  { name: "Arts visuels & Graphisme", sector: "Art & Culture" },
  { name: "Musique & Spectacle", sector: "Art & Culture" },
  { name: "Mode & Stylisme", sector: "Art & Culture" },

  // Autre
  { name: "Assistanat & Secrétariat", sector: "Autre" },
  { name: "Sécurité & Gardiennage", sector: "Autre" },
  { name: "Bénévolat & Service civique", sector: "Autre" },
];

// ─────────────────────────────────────────────────────────────────────────────
// SKILLS (~120)
// ─────────────────────────────────────────────────────────────────────────────
const SKILLS = [
  // Tech
  "JavaScript", "TypeScript", "React", "Next.js", "Vue.js", "Angular",
  "Node.js", "Python", "Django", "FastAPI", "PHP", "Laravel", "Java", "Spring Boot",
  "C#", ".NET", "Go", "Rust", "Flutter", "React Native", "Swift", "Kotlin",
  "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Prisma",
  "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Terraform", "CI/CD",
  "Git", "GitHub", "GitLab", "Linux", "Nginx",
  "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Pandas",
  "REST API", "GraphQL", "gRPC", "Microservices",
  "Cybersécurité", "Pentest", "OWASP", "ISO 27001",
  "Figma", "Adobe XD", "Photoshop", "Illustrator",

  // Finance & Business
  "Comptabilité générale", "SYSCOHADA", "IFRS", "OHADA",
  "Analyse financière", "Modélisation financière", "Excel avancé", "Power BI",
  "Gestion de trésorerie", "Audit interne", "Fiscalité africaine",
  "Salesforce", "SAP", "Odoo", "QuickBooks",

  // Soft Skills
  "Management d'équipe", "Leadership", "Communication", "Négociation",
  "Gestion de projet", "Agilité / Scrum", "PRINCE2", "PMP",
  "Résolution de problèmes", "Esprit critique", "Adaptabilité",
  "Travail en équipe", "Autonomie", "Rigueur",

  // Langues
  "Français professionnel", "Anglais professionnel", "Anglais courant",
  "Espagnol", "Arabe", "Portugais",

  // Santé
  "Soins infirmiers", "Chirurgie", "Médecine interne", "Pédiatrie",
  "Santé publique", "Épidémiologie", "Pharmacologie",

  // ONG
  "Rédaction de rapports bailleurs", "Suivi-évaluation (M&E)",
  "Logframe / LFA", "Coordination humanitaire", "MEAL",

  // Autres
  "Conduite de chantier", "AutoCAD", "Revit", "BIM",
  "HSSE", "Audit HSE", "ISO 9001", "ISO 14001",
  "Logistique & Supply Chain", "Dédouanement", "Commerce international",
  "Community Management", "SEO / SEA", "Google Analytics", "HubSpot",
  "Rédaction professionnelle", "Traduction",
];

// ─────────────────────────────────────────────────────────────────────────────
// COUNTRIES — Afrique subsaharienne uniquement (29 pays)
// ─────────────────────────────────────────────────────────────────────────────
const COUNTRIES = [
  // CEMAC — Afrique Centrale
  { name: "Cameroun",                   nameEn: "Cameroon",                  isoCode: "CM", continent: "Afrique centrale",  continentEn: "Central Africa",  currency: "XAF", phoneCode: "+237" },
  { name: "Gabon",                      nameEn: "Gabon",                     isoCode: "GA", continent: "Afrique centrale",  continentEn: "Central Africa",  currency: "XAF", phoneCode: "+241" },
  { name: "République du Congo",        nameEn: "Republic of the Congo",     isoCode: "CG", continent: "Afrique centrale",  continentEn: "Central Africa",  currency: "XAF", phoneCode: "+242" },
  { name: "République Centrafricaine",  nameEn: "Central African Republic",  isoCode: "CF", continent: "Afrique centrale",  continentEn: "Central Africa",  currency: "XAF", phoneCode: "+236" },
  { name: "Tchad",                      nameEn: "Chad",                      isoCode: "TD", continent: "Afrique centrale",  continentEn: "Central Africa",  currency: "XAF", phoneCode: "+235" },
  { name: "Guinée Équatoriale",         nameEn: "Equatorial Guinea",         isoCode: "GQ", continent: "Afrique centrale",  continentEn: "Central Africa",  currency: "XAF", phoneCode: "+240" },
  // CEDEAO — Afrique de l'Ouest
  { name: "Bénin",                      nameEn: "Benin",                     isoCode: "BJ", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "XOF", phoneCode: "+229" },
  { name: "Burkina Faso",               nameEn: "Burkina Faso",              isoCode: "BF", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "XOF", phoneCode: "+226" },
  { name: "Cap-Vert",                   nameEn: "Cape Verde",                isoCode: "CV", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "CVE", phoneCode: "+238" },
  { name: "Côte d'Ivoire",              nameEn: "Ivory Coast",               isoCode: "CI", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "XOF", phoneCode: "+225" },
  { name: "Gambie",                     nameEn: "Gambia",                    isoCode: "GM", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "GMD", phoneCode: "+220" },
  { name: "Ghana",                      nameEn: "Ghana",                     isoCode: "GH", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "GHS", phoneCode: "+233" },
  { name: "Guinée",                     nameEn: "Guinea",                    isoCode: "GN", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "GNF", phoneCode: "+224" },
  { name: "Guinée-Bissau",              nameEn: "Guinea-Bissau",             isoCode: "GW", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "XOF", phoneCode: "+245" },
  { name: "Libéria",                    nameEn: "Liberia",                   isoCode: "LR", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "LRD", phoneCode: "+231" },
  { name: "Mali",                       nameEn: "Mali",                      isoCode: "ML", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "XOF", phoneCode: "+223" },
  { name: "Niger",                      nameEn: "Niger",                     isoCode: "NE", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "XOF", phoneCode: "+227" },
  { name: "Nigeria",                    nameEn: "Nigeria",                   isoCode: "NG", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "NGN", phoneCode: "+234" },
  { name: "Sénégal",                    nameEn: "Senegal",                   isoCode: "SN", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "XOF", phoneCode: "+221" },
  { name: "Sierra Leone",               nameEn: "Sierra Leone",              isoCode: "SL", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "SLL", phoneCode: "+232" },
  { name: "Togo",                       nameEn: "Togo",                      isoCode: "TG", continent: "Afrique de l'Ouest", continentEn: "West Africa",    currency: "XOF", phoneCode: "+228" },
  // Afrique de l'Est & Australe
  { name: "Kenya",                      nameEn: "Kenya",                     isoCode: "KE", continent: "Afrique de l'Est",  continentEn: "East Africa",     currency: "KES", phoneCode: "+254" },
  { name: "Ouganda",                    nameEn: "Uganda",                    isoCode: "UG", continent: "Afrique de l'Est",  continentEn: "East Africa",     currency: "UGX", phoneCode: "+256" },
  { name: "Tanzanie",                   nameEn: "Tanzania",                  isoCode: "TZ", continent: "Afrique de l'Est",  continentEn: "East Africa",     currency: "TZS", phoneCode: "+255" },
  { name: "Rwanda",                     nameEn: "Rwanda",                    isoCode: "RW", continent: "Afrique de l'Est",  continentEn: "East Africa",     currency: "RWF", phoneCode: "+250" },
  { name: "Afrique du Sud",             nameEn: "South Africa",              isoCode: "ZA", continent: "Afrique australe",  continentEn: "Southern Africa", currency: "ZAR", phoneCode: "+27"  },
  { name: "Zambie",                     nameEn: "Zambia",                    isoCode: "ZM", continent: "Afrique australe",  continentEn: "Southern Africa", currency: "ZMW", phoneCode: "+260" },
  { name: "Malawi",                     nameEn: "Malawi",                    isoCode: "MW", continent: "Afrique australe",  continentEn: "Southern Africa", currency: "MWK", phoneCode: "+265" },
];

// ─────────────────────────────────────────────────────────────────────────────
// CITIES — liste complète par pays (doublons supprimés)
// ─────────────────────────────────────────────────────────────────────────────
const CITIES: { name: string; country: string }[] = [
  // ── Cameroun (CM) ──
  { name: "Douala", country: "CM" }, { name: "Yaoundé", country: "CM" }, { name: "Garoua", country: "CM" },
  { name: "Bamenda", country: "CM" }, { name: "Maroua", country: "CM" }, { name: "Bafoussam", country: "CM" },
  { name: "Nkongsamba", country: "CM" }, { name: "Kumba", country: "CM" }, { name: "Mbalmayo", country: "CM" },
  { name: "Bertoua", country: "CM" }, { name: "Ebolowa", country: "CM" }, { name: "Limbé", country: "CM" },
  { name: "Foumban", country: "CM" }, { name: "Dschang", country: "CM" }, { name: "Edéa", country: "CM" },
  { name: "Buea", country: "CM" }, { name: "Yagoua", country: "CM" }, { name: "Kousséri", country: "CM" },
  { name: "Meiganga", country: "CM" }, { name: "Mbandjok", country: "CM" }, { name: "Banyo", country: "CM" },
  { name: "Batouri", country: "CM" }, { name: "Tibati", country: "CM" }, { name: "Tiko", country: "CM" },
  { name: "Abong-Mbang", country: "CM" }, { name: "Sangmélima", country: "CM" }, { name: "Ngaoundéré", country: "CM" },
  { name: "Bélabo", country: "CM" }, { name: "Akonolinga", country: "CM" }, { name: "Eséka", country: "CM" },
  { name: "Penja", country: "CM" }, { name: "Manjo", country: "CM" }, { name: "Muyuka", country: "CM" },
  { name: "Bangangté", country: "CM" }, { name: "Mbouda", country: "CM" }, { name: "Foumbot", country: "CM" },
  { name: "Bafang", country: "CM" }, { name: "Melong", country: "CM" }, { name: "Mbanga", country: "CM" },
  { name: "Loum", country: "CM" }, { name: "Nkambé", country: "CM" }, { name: "Wum", country: "CM" },
  { name: "Fundong", country: "CM" }, { name: "Kumbo", country: "CM" }, { name: "Obala", country: "CM" },
  { name: "Garoua-Boulaï", country: "CM" }, { name: "Figuil", country: "CM" }, { name: "Pitoa", country: "CM" },
  { name: "Lagdo", country: "CM" }, { name: "Guider", country: "CM" },
  // ── République Centrafricaine (CF) ──
  { name: "Bangui", country: "CF" }, { name: "Bimbo", country: "CF" }, { name: "Berbérati", country: "CF" },
  { name: "Carnot", country: "CF" }, { name: "Bambari", country: "CF" }, { name: "Bouar", country: "CF" },
  { name: "Bossangoa", country: "CF" }, { name: "Bria", country: "CF" }, { name: "Kaga-Bandoro", country: "CF" },
  { name: "Bozoum", country: "CF" }, { name: "Paoua", country: "CF" }, { name: "Nola", country: "CF" },
  { name: "Mbaïki", country: "CF" }, { name: "Sibut", country: "CF" }, { name: "Damara", country: "CF" },
  { name: "Batangafo", country: "CF" }, { name: "Alindao", country: "CF" }, { name: "Kouango", country: "CF" },
  { name: "Mongoumba", country: "CF" }, { name: "Zémio", country: "CF" }, { name: "Obo", country: "CF" },
  { name: "Birao", country: "CF" }, { name: "Ouadda", country: "CF" }, { name: "Bakouma", country: "CF" },
  { name: "Ippy", country: "CF" }, { name: "Grimari", country: "CF" }, { name: "Kabo", country: "CF" },
  { name: "Markounda", country: "CF" }, { name: "Bouca", country: "CF" }, { name: "Dékoa", country: "CF" },
  { name: "Yaloké", country: "CF" }, { name: "Bossembélé", country: "CF" }, { name: "Baoro", country: "CF" },
  { name: "Baboua", country: "CF" }, { name: "Ngoula", country: "CF" },
  // ── Gabon (GA) ──
  { name: "Libreville", country: "GA" }, { name: "Port-Gentil", country: "GA" }, { name: "Franceville", country: "GA" },
  { name: "Oyem", country: "GA" }, { name: "Moanda", country: "GA" }, { name: "Mouila", country: "GA" },
  { name: "Lambaréné", country: "GA" }, { name: "Tchibanga", country: "GA" }, { name: "Koulamoutou", country: "GA" },
  { name: "Makokou", country: "GA" }, { name: "Lastoursville", country: "GA" }, { name: "Bitam", country: "GA" },
  { name: "Ntoum", country: "GA" }, { name: "Mounana", country: "GA" }, { name: "Akanda", country: "GA" },
  { name: "Owendo", country: "GA" }, { name: "Lékoni", country: "GA" }, { name: "Mayumba", country: "GA" },
  { name: "Mitzic", country: "GA" }, { name: "Booué", country: "GA" }, { name: "Ndjolé", country: "GA" },
  // ── République du Congo (CG) ──
  { name: "Brazzaville", country: "CG" }, { name: "Pointe-Noire", country: "CG" }, { name: "Dolisie", country: "CG" },
  { name: "Nkayi", country: "CG" }, { name: "Ouesso", country: "CG" }, { name: "Mossendjo", country: "CG" },
  { name: "Owando", country: "CG" }, { name: "Madingou", country: "CG" }, { name: "Gamboma", country: "CG" },
  { name: "Impfondo", country: "CG" }, { name: "Sibiti", country: "CG" }, { name: "Makoua", country: "CG" },
  { name: "Loutété", country: "CG" }, { name: "Ngamaba-Mfilou", country: "CG" }, { name: "Loandjili", country: "CG" },
  { name: "Tchintchabé", country: "CG" }, { name: "Bouansa", country: "CG" }, { name: "Kidoumou", country: "CG" },
  { name: "Kimbédi", country: "CG" }, { name: "Divénié", country: "CG" }, { name: "Etoumbi", country: "CG" },
  { name: "Kellé", country: "CG" }, { name: "Okoyo", country: "CG" }, { name: "Sembé", country: "CG" },
  { name: "Souanké", country: "CG" }, { name: "Zanaga", country: "CG" },
  // ── Guinée Équatoriale (GQ) ──
  { name: "Malabo", country: "GQ" }, { name: "Bata", country: "GQ" }, { name: "Ebebiyín", country: "GQ" },
  { name: "Mongomo", country: "GQ" }, { name: "Aconibe", country: "GQ" }, { name: "Evinayong", country: "GQ" },
  { name: "Luba", country: "GQ" }, { name: "Riaba", country: "GQ" }, { name: "Akurenam", country: "GQ" },
  { name: "Moca", country: "GQ" }, { name: "Nsok", country: "GQ" }, { name: "Niefang", country: "GQ" },
  { name: "Miboman", country: "GQ" }, { name: "Ayene", country: "GQ" }, { name: "Mbini", country: "GQ" },
  { name: "Cogo", country: "GQ" }, { name: "Bidjabidjan", country: "GQ" }, { name: "Mfumu", country: "GQ" },
  { name: "Bitica", country: "GQ" }, { name: "Machinda", country: "GQ" },
  // ── Tchad (TD) ──
  { name: "N'Djaména", country: "TD" }, { name: "Moundou", country: "TD" }, { name: "Sarh", country: "TD" },
  { name: "Abéché", country: "TD" }, { name: "Koumra", country: "TD" }, { name: "Pala", country: "TD" },
  { name: "Am Timan", country: "TD" }, { name: "Bongor", country: "TD" }, { name: "Mongo", country: "TD" },
  { name: "Doba", country: "TD" }, { name: "Ati", country: "TD" }, { name: "Laï", country: "TD" },
  { name: "Oum Hadjer", country: "TD" }, { name: "Bitkine", country: "TD" }, { name: "Massaguet", country: "TD" },
  { name: "Mao", country: "TD" }, { name: "Bol", country: "TD" }, { name: "Faya-Largeau", country: "TD" },
  { name: "Biltine", country: "TD" }, { name: "Iriba", country: "TD" }, { name: "Amdjarass", country: "TD" },
  { name: "Moussoro", country: "TD" }, { name: "Ngouri", country: "TD" }, { name: "Bousso", country: "TD" },
  { name: "Dourbali", country: "TD" }, { name: "Kélo", country: "TD" }, { name: "Guélengdeng", country: "TD" },
  { name: "Béré", country: "TD" }, { name: "Benoye", country: "TD" }, { name: "Gounou Gaya", country: "TD" },
  { name: "Fianga", country: "TD" }, { name: "Léré", country: "TD" }, { name: "Kabiya", country: "TD" },
  // ── Bénin (BJ) ──
  { name: "Cotonou", country: "BJ" }, { name: "Porto-Novo", country: "BJ" }, { name: "Parakou", country: "BJ" },
  { name: "Abomey-Calavi", country: "BJ" }, { name: "Djougou", country: "BJ" }, { name: "Bohicon", country: "BJ" },
  { name: "Kandi", country: "BJ" }, { name: "Ouidah", country: "BJ" }, { name: "Abomey", country: "BJ" },
  { name: "Natitingou", country: "BJ" }, { name: "Lokossa", country: "BJ" }, { name: "Pobè", country: "BJ" },
  { name: "Savalou", country: "BJ" }, { name: "Sakété", country: "BJ" }, { name: "Tchaourou", country: "BJ" },
  { name: "Bembèrèkè", country: "BJ" }, { name: "N'Dali", country: "BJ" }, { name: "Bassila", country: "BJ" },
  { name: "Copargo", country: "BJ" }, { name: "Toucountouna", country: "BJ" }, { name: "Bantè", country: "BJ" },
  { name: "Dassa-Zoumè", country: "BJ" }, { name: "Savè", country: "BJ" }, { name: "Adja-Ouèrè", country: "BJ" },
  { name: "Ifangni", country: "BJ" }, { name: "Kétou", country: "BJ" }, { name: "Zagnanado", country: "BJ" },
  // ── Burkina Faso (BF) ──
  { name: "Ouagadougou", country: "BF" }, { name: "Bobo-Dioulasso", country: "BF" }, { name: "Koudougou", country: "BF" },
  { name: "Banfora", country: "BF" }, { name: "Ouahigouya", country: "BF" }, { name: "Kaya", country: "BF" },
  { name: "Fada N'Gourma", country: "BF" }, { name: "Tenkodogo", country: "BF" }, { name: "Dédougou", country: "BF" },
  { name: "Houndé", country: "BF" }, { name: "Manga", country: "BF" }, { name: "Pouytenga", country: "BF" },
  { name: "Yako", country: "BF" }, { name: "Réo", country: "BF" }, { name: "Zorgho", country: "BF" },
  { name: "Ziniaré", country: "BF" }, { name: "Gourcy", country: "BF" }, { name: "Diébougou", country: "BF" },
  { name: "Niangoloko", country: "BF" }, { name: "Orodara", country: "BF" }, { name: "Dano", country: "BF" },
  { name: "Gaoua", country: "BF" }, { name: "Bogandé", country: "BF" }, { name: "Garango", country: "BF" },
  { name: "Titao", country: "BF" }, { name: "Tougan", country: "BF" }, { name: "Nouna", country: "BF" },
  { name: "Kombissiri", country: "BF" }, { name: "Léo", country: "BF" }, { name: "Goulourou", country: "BF" },
  { name: "Boromo", country: "BF" }, { name: "Sindou", country: "BF" }, { name: "Sapouy", country: "BF" },
  { name: "Poni", country: "BF" }, { name: "Boussé", country: "BF" }, { name: "Koupéla", country: "BF" },
  // ── Cap-Vert (CV) ──
  { name: "Praia", country: "CV" }, { name: "Mindelo", country: "CV" }, { name: "Santa Maria", country: "CV" },
  { name: "Assomada", country: "CV" }, { name: "Porto Novo", country: "CV" }, { name: "Tarrafal", country: "CV" },
  { name: "Pedra Badejo", country: "CV" }, { name: "São Filipe", country: "CV" }, { name: "Espargos", country: "CV" },
  { name: "Sal Rei", country: "CV" }, { name: "Ribeira Grande", country: "CV" }, { name: "Pombas", country: "CV" },
  { name: "Ponta do Sol", country: "CV" }, { name: "Calheta de São Miguel", country: "CV" }, { name: "Mosteiros", country: "CV" },
  { name: "Nova Sintra", country: "CV" }, { name: "Cidade Velha", country: "CV" }, { name: "Ribeira Brava", country: "CV" },
  { name: "Boa Entrada", country: "CV" },
  // ── Côte d'Ivoire (CI) ──
  { name: "Abidjan", country: "CI" }, { name: "Bouaké", country: "CI" }, { name: "Daloa", country: "CI" },
  { name: "Yamoussoukro", country: "CI" }, { name: "San-Pédro", country: "CI" }, { name: "Korhogo", country: "CI" },
  { name: "Man", country: "CI" }, { name: "Gagnoa", country: "CI" }, { name: "Abengourou", country: "CI" },
  { name: "Agboville", country: "CI" }, { name: "Dimbokro", country: "CI" }, { name: "Bondoukou", country: "CI" },
  { name: "Bouaflé", country: "CI" }, { name: "Séguéla", country: "CI" }, { name: "Issia", country: "CI" },
  { name: "Lakota", country: "CI" }, { name: "Sassandra", country: "CI" }, { name: "Mankono", country: "CI" },
  { name: "Katiola", country: "CI" }, { name: "Daoukro", country: "CI" }, { name: "Sinfra", country: "CI" },
  { name: "Oumé", country: "CI" }, { name: "Adzopé", country: "CI" }, { name: "Dabou", country: "CI" },
  { name: "Soubré", country: "CI" }, { name: "Grand-Bassam", country: "CI" }, { name: "Tabou", country: "CI" },
  { name: "Ferkessédougou", country: "CI" }, { name: "Béoumi", country: "CI" },
  // ── Gambie (GM) ──
  { name: "Banjul", country: "GM" }, { name: "Serrekunda", country: "GM" }, { name: "Brikama", country: "GM" },
  { name: "Bakau", country: "GM" }, { name: "Farafenni", country: "GM" }, { name: "Lamin", country: "GM" },
  { name: "Sukuta", country: "GM" }, { name: "Gunjur", country: "GM" }, { name: "Basse Santa Su", country: "GM" },
  { name: "Kerewan", country: "GM" }, { name: "Soma", country: "GM" }, { name: "Barra", country: "GM" },
  { name: "Essau", country: "GM" }, { name: "Kwinella", country: "GM" }, { name: "Jambanjelly", country: "GM" },
  { name: "Bansang", country: "GM" }, { name: "Janjanbureh", country: "GM" }, { name: "Fatoto", country: "GM" },
  { name: "Diabugu", country: "GM" }, { name: "Mansa Konko", country: "GM" }, { name: "Kaur", country: "GM" },
  // ── Ghana (GH) ──
  { name: "Accra", country: "GH" }, { name: "Kumasi", country: "GH" }, { name: "Tamale", country: "GH" },
  { name: "Sekondi-Takoradi", country: "GH" }, { name: "Tema", country: "GH" }, { name: "Sunyani", country: "GH" },
  { name: "Cape Coast", country: "GH" }, { name: "Obuasi", country: "GH" }, { name: "Koforidua", country: "GH" },
  { name: "Ho", country: "GH" }, { name: "Berekum", country: "GH" }, { name: "Wa", country: "GH" },
  { name: "Techiman", country: "GH" }, { name: "Mampong", country: "GH" }, { name: "Ejura", country: "GH" },
  { name: "Tarkwa", country: "GH" }, { name: "Nsawam", country: "GH" }, { name: "Navrongo", country: "GH" },
  { name: "Bolgatanga", country: "GH" }, { name: "Yendi", country: "GH" }, { name: "Bawku", country: "GH" },
  { name: "Savelugu", country: "GH" }, { name: "Salaga", country: "GH" }, { name: "Atebubu", country: "GH" },
  { name: "Wenchi", country: "GH" }, { name: "Hohoe", country: "GH" }, { name: "Aflao", country: "GH" },
  // ── Guinée (GN) ──
  { name: "Conakry", country: "GN" }, { name: "Nzérékoré", country: "GN" }, { name: "Kankan", country: "GN" },
  { name: "Kindia", country: "GN" }, { name: "Labé", country: "GN" }, { name: "Mamou", country: "GN" },
  { name: "Boké", country: "GN" }, { name: "Macenta", country: "GN" }, { name: "Kissidougou", country: "GN" },
  { name: "Guéckédou", country: "GN" }, { name: "Faranah", country: "GN" }, { name: "Siguiri", country: "GN" },
  { name: "Dinguiraye", country: "GN" }, { name: "Kouroussa", country: "GN" }, { name: "Mandiana", country: "GN" },
  { name: "Dabola", country: "GN" }, { name: "Télimélé", country: "GN" }, { name: "Boffa", country: "GN" },
  { name: "Kamsar", country: "GN" }, { name: "Fria", country: "GN" }, { name: "Dubréka", country: "GN" },
  { name: "Coyah", country: "GN" }, { name: "Forécariah", country: "GN" }, { name: "Pita", country: "GN" },
  { name: "Lélouma", country: "GN" }, { name: "Koubia", country: "GN" }, { name: "Tougué", country: "GN" },
  { name: "Gaoual", country: "GN" }, { name: "Koundara", country: "GN" }, { name: "Kérouané", country: "GN" },
  { name: "Beyla", country: "GN" }, { name: "Lola", country: "GN" }, { name: "Yomou", country: "GN" },
  // ── Guinée-Bissau (GW) ──
  { name: "Bissau", country: "GW" }, { name: "Gabú", country: "GW" }, { name: "Bafatá", country: "GW" },
  { name: "Cacheu", country: "GW" }, { name: "Mansôa", country: "GW" }, { name: "Catió", country: "GW" },
  { name: "Bolama", country: "GW" }, { name: "Quinhamel", country: "GW" }, { name: "Bissorã", country: "GW" },
  { name: "Farim", country: "GW" }, { name: "Canchungo", country: "GW" }, { name: "São Domingos", country: "GW" },
  { name: "Fulacunda", country: "GW" }, { name: "Empada", country: "GW" }, { name: "Tite", country: "GW" },
  { name: "Bambadinca", country: "GW" }, { name: "Xitole", country: "GW" }, { name: "Pitche", country: "GW" },
  { name: "Buba", country: "GW" }, { name: "Bubaque", country: "GW" }, { name: "Quebo", country: "GW" },
  // ── Libéria (LR) ──
  { name: "Monrovia", country: "LR" }, { name: "Gbarnga", country: "LR" }, { name: "Buchanan", country: "LR" },
  { name: "Kakata", country: "LR" }, { name: "Voinjama", country: "LR" }, { name: "Zwedru", country: "LR" },
  { name: "Saclepea", country: "LR" }, { name: "Harper", country: "LR" }, { name: "Robertport", country: "LR" },
  { name: "Tubmanburg", country: "LR" }, { name: "Pleebo", country: "LR" }, { name: "Greenville", country: "LR" },
  { name: "Barclayville", country: "LR" }, { name: "Careysburg", country: "LR" }, { name: "Tappita", country: "LR" },
  { name: "Sanoyie", country: "LR" }, { name: "Robertsport", country: "LR" }, { name: "Fish Town", country: "LR" },
  { name: "Sanoquellie", country: "LR" }, { name: "Tokadeh", country: "LR" },
  // ── Mali (ML) ──
  { name: "Bamako", country: "ML" }, { name: "Sikasso", country: "ML" }, { name: "Ségou", country: "ML" },
  { name: "Koutiala", country: "ML" }, { name: "Mopti", country: "ML" }, { name: "Kayes", country: "ML" },
  { name: "Gao", country: "ML" }, { name: "Kalabancoro", country: "ML" }, { name: "Kati", country: "ML" },
  { name: "San", country: "ML" }, { name: "Djenné", country: "ML" }, { name: "Markala", country: "ML" },
  { name: "Timbuktu", country: "ML" }, { name: "Niono", country: "ML" }, { name: "Bougouni", country: "ML" },
  { name: "Kolondiéba", country: "ML" }, { name: "Baguinéda", country: "ML" }, { name: "Dioïla", country: "ML" },
  { name: "Yanfolila", country: "ML" }, { name: "Koulikoro", country: "ML" }, { name: "Banamba", country: "ML" },
  { name: "Kita", country: "ML" }, { name: "Nioro", country: "ML" }, { name: "Diéma", country: "ML" },
  { name: "Yélimané", country: "ML" }, { name: "Goundam", country: "ML" }, { name: "Douentza", country: "ML" },
  { name: "Bandiagara", country: "ML" }, { name: "Bankass", country: "ML" }, { name: "Koro", country: "ML" },
  { name: "Taoudenni", country: "ML" },
  // ── Niger (NE) ──
  { name: "Niamey", country: "NE" }, { name: "Zinder", country: "NE" }, { name: "Maradi", country: "NE" },
  { name: "Agadez", country: "NE" }, { name: "Tahoua", country: "NE" }, { name: "Dosso", country: "NE" },
  { name: "Birni N'Konni", country: "NE" }, { name: "Tessaoua", country: "NE" }, { name: "Gaya", country: "NE" },
  { name: "Magaria", country: "NE" }, { name: "Dungass", country: "NE" }, { name: "Matamèye", country: "NE" },
  { name: "Diffa", country: "NE" }, { name: "N'Guigmi", country: "NE" }, { name: "Madaoua", country: "NE" },
  { name: "Bouza", country: "NE" }, { name: "Illéla", country: "NE" }, { name: "Filingué", country: "NE" },
  { name: "Abalak", country: "NE" }, { name: "Tchintabaraden", country: "NE" }, { name: "Keita", country: "NE" },
  { name: "Dakoro", country: "NE" }, { name: "Mayahi", country: "NE" }, { name: "Kantché", country: "NE" },
  { name: "Tanout", country: "NE" }, { name: "Gouré", country: "NE" }, { name: "Maïné-Soroa", country: "NE" },
  { name: "Bosso", country: "NE" }, { name: "Ayorou", country: "NE" }, { name: "Ouallam", country: "NE" },
  { name: "Say", country: "NE" }, { name: "Téra", country: "NE" }, { name: "Balleyara", country: "NE" },
  // ── Nigeria (NG) ──
  { name: "Lagos", country: "NG" }, { name: "Kano", country: "NG" }, { name: "Ibadan", country: "NG" },
  { name: "Abuja", country: "NG" }, { name: "Port Harcourt", country: "NG" }, { name: "Benin City", country: "NG" },
  { name: "Kaduna", country: "NG" }, { name: "Enugu", country: "NG" }, { name: "Onitsha", country: "NG" },
  { name: "Warri", country: "NG" }, { name: "Ilorin", country: "NG" }, { name: "Ogbomosho", country: "NG" },
  { name: "Maiduguri", country: "NG" }, { name: "Zaria", country: "NG" }, { name: "Aba", country: "NG" },
  { name: "Jos", country: "NG" }, { name: "Abeokuta", country: "NG" }, { name: "Oshogbo", country: "NG" },
  { name: "Sokoto", country: "NG" }, { name: "Calabar", country: "NG" }, { name: "Katsina", country: "NG" },
  { name: "Minna", country: "NG" }, { name: "Uyo", country: "NG" }, { name: "Owerri", country: "NG" },
  { name: "Umuahia", country: "NG" }, { name: "Yola", country: "NG" }, { name: "Makurdi", country: "NG" },
  { name: "Bauchi", country: "NG" }, { name: "Damaturu", country: "NG" }, { name: "Gombe", country: "NG" },
  { name: "Jalingo", country: "NG" }, { name: "Lokoja", country: "NG" }, { name: "Awka", country: "NG" },
  { name: "Nnewi", country: "NG" }, { name: "Sapele", country: "NG" }, { name: "Dutse", country: "NG" },
  { name: "Hadejia", country: "NG" }, { name: "Azare", country: "NG" }, { name: "Potiskum", country: "NG" },
  { name: "Biu", country: "NG" }, { name: "Damboa", country: "NG" },
  // ── Sénégal (SN) ──
  { name: "Dakar", country: "SN" }, { name: "Touba", country: "SN" }, { name: "Thiès", country: "SN" },
  { name: "Saint-Louis", country: "SN" }, { name: "Kaolack", country: "SN" }, { name: "Mbour", country: "SN" },
  { name: "Ziguinchor", country: "SN" }, { name: "Diourbel", country: "SN" }, { name: "Louga", country: "SN" },
  { name: "Tambacounda", country: "SN" }, { name: "Kolda", country: "SN" }, { name: "Fatick", country: "SN" },
  { name: "Matam", country: "SN" }, { name: "Bignona", country: "SN" }, { name: "Nioro du Rip", country: "SN" },
  { name: "Kédougou", country: "SN" }, { name: "Sédhiou", country: "SN" }, { name: "Dagana", country: "SN" },
  { name: "Podor", country: "SN" }, { name: "Pikine", country: "SN" }, { name: "Guédiawaye", country: "SN" },
  { name: "Rufisque", country: "SN" }, { name: "Tivaouane", country: "SN" }, { name: "Mbacké", country: "SN" },
  { name: "Bambey", country: "SN" }, { name: "Dahra", country: "SN" }, { name: "Ranérou", country: "SN" },
  { name: "Kanel", country: "SN" }, { name: "Koungheul", country: "SN" }, { name: "Birkelane", country: "SN" },
  { name: "Kaffrine", country: "SN" }, { name: "Kounkané", country: "SN" }, { name: "Saraya", country: "SN" },
  { name: "Salémata", country: "SN" },
  // ── Sierra Leone (SL) ──
  { name: "Freetown", country: "SL" }, { name: "Bo", country: "SL" }, { name: "Kenema", country: "SL" },
  { name: "Makeni", country: "SL" }, { name: "Koidu", country: "SL" }, { name: "Lunsar", country: "SL" },
  { name: "Port Loko", country: "SL" }, { name: "Kabala", country: "SL" }, { name: "Magburaka", country: "SL" },
  { name: "Waterloo", country: "SL" }, { name: "Moyamba", country: "SL" }, { name: "Pujehun", country: "SL" },
  { name: "Bonthe", country: "SL" }, { name: "Kailahun", country: "SL" }, { name: "Pendembu", country: "SL" },
  { name: "Kambia", country: "SL" }, { name: "Kamakwie", country: "SL" }, { name: "Newton", country: "SL" },
  { name: "Mange", country: "SL" }, { name: "Gondama", country: "SL" }, { name: "Tormabum", country: "SL" },
  // ── Togo (TG) ──
  { name: "Lomé", country: "TG" }, { name: "Sokodé", country: "TG" }, { name: "Kara", country: "TG" },
  { name: "Atakpamé", country: "TG" }, { name: "Kpalimé", country: "TG" }, { name: "Dapaong", country: "TG" },
  { name: "Tsévié", country: "TG" }, { name: "Aného", country: "TG" }, { name: "Mango", country: "TG" },
  { name: "Bafilo", country: "TG" }, { name: "Bassar", country: "TG" }, { name: "Sotouboua", country: "TG" },
  { name: "Niamtougou", country: "TG" }, { name: "Tchamba", country: "TG" }, { name: "Tandjouaré", country: "TG" },
  { name: "Cinkassé", country: "TG" }, { name: "Blitta", country: "TG" }, { name: "Agou", country: "TG" },
  { name: "Amlamé", country: "TG" }, { name: "Badou", country: "TG" }, { name: "Tabligbo", country: "TG" },
  { name: "Vogan", country: "TG" }, { name: "Adakpamé", country: "TG" },
  // ── Kenya (KE) ──
  { name: "Nairobi", country: "KE" }, { name: "Mombasa", country: "KE" }, { name: "Kisumu", country: "KE" },
  { name: "Nakuru", country: "KE" }, { name: "Eldoret", country: "KE" }, { name: "Ruiru", country: "KE" },
  { name: "Malindi", country: "KE" }, { name: "Thika", country: "KE" }, { name: "Kitale", country: "KE" },
  { name: "Kisii", country: "KE" }, { name: "Kakamega", country: "KE" }, { name: "Garissa", country: "KE" },
  { name: "Meru", country: "KE" }, { name: "Embu", country: "KE" }, { name: "Nyeri", country: "KE" },
  { name: "Kericho", country: "KE" }, { name: "Machakos", country: "KE" }, { name: "Naivasha", country: "KE" },
  { name: "Bungoma", country: "KE" }, { name: "Homa Bay", country: "KE" }, { name: "Isiolo", country: "KE" },
  { name: "Kitui", country: "KE" }, { name: "Lamu", country: "KE" }, { name: "Lodwar", country: "KE" },
  { name: "Mandera", country: "KE" }, { name: "Marsabit", country: "KE" }, { name: "Wajir", country: "KE" },
  { name: "Kilifi", country: "KE" }, { name: "Chuka", country: "KE" }, { name: "Migori", country: "KE" },
  // ── Ouganda (UG) ──
  { name: "Kampala", country: "UG" }, { name: "Entebbe", country: "UG" }, { name: "Jinja", country: "UG" },
  { name: "Gulu", country: "UG" }, { name: "Mbarara", country: "UG" }, { name: "Mbale", country: "UG" },
  { name: "Mukono", country: "UG" }, { name: "Kasese", country: "UG" }, { name: "Masaka", country: "UG" },
  { name: "Lira", country: "UG" }, { name: "Soroti", country: "UG" }, { name: "Kitgum", country: "UG" },
  { name: "Arua", country: "UG" }, { name: "Fort Portal", country: "UG" }, { name: "Tororo", country: "UG" },
  { name: "Iganga", country: "UG" }, { name: "Wakiso", country: "UG" }, { name: "Nansana", country: "UG" },
  { name: "Mubende", country: "UG" }, { name: "Masindi", country: "UG" }, { name: "Nebbi", country: "UG" },
  { name: "Kabale", country: "UG" }, { name: "Rukungiri", country: "UG" }, { name: "Bushenyi", country: "UG" },
  { name: "Hoima", country: "UG" }, { name: "Luwero", country: "UG" }, { name: "Kamuli", country: "UG" },
  { name: "Kapchorwa", country: "UG" }, { name: "Bundibugyo", country: "UG" }, { name: "Ibanda", country: "UG" },
  { name: "Ntungamo", country: "UG" }, { name: "Kisoro", country: "UG" },
  // ── Tanzanie (TZ) ──
  { name: "Dar es Salaam", country: "TZ" }, { name: "Mwanza", country: "TZ" }, { name: "Arusha", country: "TZ" },
  { name: "Dodoma", country: "TZ" }, { name: "Mbeya", country: "TZ" }, { name: "Morogoro", country: "TZ" },
  { name: "Tanga", country: "TZ" }, { name: "Kigoma", country: "TZ" }, { name: "Zanzibar", country: "TZ" },
  { name: "Tabora", country: "TZ" }, { name: "Mtwara", country: "TZ" }, { name: "Singida", country: "TZ" },
  { name: "Shinyanga", country: "TZ" }, { name: "Musoma", country: "TZ" }, { name: "Iringa", country: "TZ" },
  { name: "Songea", country: "TZ" }, { name: "Sumbawanga", country: "TZ" }, { name: "Lindi", country: "TZ" },
  { name: "Moshi", country: "TZ" }, { name: "Bukoba", country: "TZ" }, { name: "Geita", country: "TZ" },
  { name: "Mpanda", country: "TZ" }, { name: "Babati", country: "TZ" }, { name: "Bagamoyo", country: "TZ" },
  { name: "Kibaha", country: "TZ" }, { name: "Njombe", country: "TZ" }, { name: "Makambako", country: "TZ" },
  { name: "Mafinga", country: "TZ" }, { name: "Kyela", country: "TZ" }, { name: "Masasi", country: "TZ" },
  // ── Rwanda (RW) ──
  { name: "Kigali", country: "RW" }, { name: "Butare", country: "RW" }, { name: "Gitarama", country: "RW" },
  { name: "Musanze", country: "RW" }, { name: "Gisenyi", country: "RW" }, { name: "Byumba", country: "RW" },
  { name: "Kibuye", country: "RW" }, { name: "Ruhengeri", country: "RW" }, { name: "Nyagatare", country: "RW" },
  { name: "Rusizi", country: "RW" }, { name: "Muhanga", country: "RW" }, { name: "Huye", country: "RW" },
  { name: "Kamonyi", country: "RW" }, { name: "Ruhango", country: "RW" }, { name: "Nyanza", country: "RW" },
  { name: "Rwamagana", country: "RW" }, { name: "Kayonza", country: "RW" }, { name: "Ngoma", country: "RW" },
  { name: "Kirehe", country: "RW" }, { name: "Gatsibo", country: "RW" }, { name: "Burera", country: "RW" },
  { name: "Nyabihu", country: "RW" }, { name: "Rubavu", country: "RW" }, { name: "Rutsiro", country: "RW" },
  { name: "Karongi", country: "RW" }, { name: "Ngororero", country: "RW" }, { name: "Nyamagabe", country: "RW" },
  { name: "Nyaruguru", country: "RW" }, { name: "Gisagara", country: "RW" },
  // ── Afrique du Sud (ZA) ──
  { name: "Johannesburg", country: "ZA" }, { name: "Le Cap", country: "ZA" }, { name: "Durban", country: "ZA" },
  { name: "Pretoria", country: "ZA" }, { name: "Port Elizabeth", country: "ZA" }, { name: "Bloemfontein", country: "ZA" },
  { name: "Pietermaritzburg", country: "ZA" }, { name: "East London", country: "ZA" }, { name: "Nelspruit", country: "ZA" },
  { name: "Kimberley", country: "ZA" }, { name: "Rustenburg", country: "ZA" }, { name: "Polokwane", country: "ZA" },
  { name: "Vereeniging", country: "ZA" }, { name: "Welkom", country: "ZA" }, { name: "Klerksdorp", country: "ZA" },
  { name: "Boksburg", country: "ZA" }, { name: "Germiston", country: "ZA" }, { name: "Springs", country: "ZA" },
  { name: "Benoni", country: "ZA" }, { name: "Roodepoort", country: "ZA" }, { name: "Potchefstroom", country: "ZA" },
  { name: "Soweto", country: "ZA" }, { name: "Midrand", country: "ZA" }, { name: "Centurion", country: "ZA" },
  { name: "Sandton", country: "ZA" }, { name: "Randburg", country: "ZA" }, { name: "Alberton", country: "ZA" },
  { name: "Brakpan", country: "ZA" }, { name: "Secunda", country: "ZA" }, { name: "Newcastle", country: "ZA" },
  { name: "Dundee", country: "ZA" }, { name: "Ladysmith", country: "ZA" }, { name: "Empangeni", country: "ZA" },
  { name: "Richards Bay", country: "ZA" }, { name: "Vryheid", country: "ZA" }, { name: "Piet Retief", country: "ZA" },
  { name: "Witbank", country: "ZA" }, { name: "Sabie", country: "ZA" }, { name: "White River", country: "ZA" },
  { name: "Bela-Bela", country: "ZA" }, { name: "Modimolle", country: "ZA" }, { name: "Mokopane", country: "ZA" },
  { name: "Tzaneen", country: "ZA" }, { name: "Phalaborwa", country: "ZA" }, { name: "Thohoyandou", country: "ZA" },
  { name: "Musina", country: "ZA" }, { name: "Upington", country: "ZA" }, { name: "Springbok", country: "ZA" },
  { name: "George", country: "ZA" }, { name: "Mossel Bay", country: "ZA" }, { name: "Knysna", country: "ZA" },
  { name: "Grahamstown", country: "ZA" }, { name: "Mthatha", country: "ZA" }, { name: "Kokstad", country: "ZA" },
  { name: "Port Shepstone", country: "ZA" }, { name: "Ixopo", country: "ZA" },
  // ── Zambie (ZM) ──
  { name: "Lusaka", country: "ZM" }, { name: "Kitwe", country: "ZM" }, { name: "Ndola", country: "ZM" },
  { name: "Kabwe", country: "ZM" }, { name: "Mufulira", country: "ZM" }, { name: "Chingola", country: "ZM" },
  { name: "Luanshya", country: "ZM" }, { name: "Livingstone", country: "ZM" }, { name: "Chipata", country: "ZM" },
  { name: "Kasama", country: "ZM" }, { name: "Mazabuka", country: "ZM" }, { name: "Mansa", country: "ZM" },
  { name: "Mongu", country: "ZM" }, { name: "Solwezi", country: "ZM" }, { name: "Kafue", country: "ZM" },
  { name: "Choma", country: "ZM" }, { name: "Kapiri Mposhi", country: "ZM" }, { name: "Chililabombwe", country: "ZM" },
  { name: "Mpika", country: "ZM" }, { name: "Isoka", country: "ZM" }, { name: "Chinsali", country: "ZM" },
  { name: "Mbala", country: "ZM" }, { name: "Kasempa", country: "ZM" }, { name: "Mumbwa", country: "ZM" },
  { name: "Kalulushi", country: "ZM" }, { name: "Petauke", country: "ZM" }, { name: "Lundazi", country: "ZM" },
  // ── Malawi (MW) ──
  { name: "Lilongwe", country: "MW" }, { name: "Blantyre", country: "MW" }, { name: "Mzuzu", country: "MW" },
  { name: "Zomba", country: "MW" }, { name: "Mangochi", country: "MW" }, { name: "Salima", country: "MW" },
  { name: "Kasungu", country: "MW" }, { name: "Balaka", country: "MW" }, { name: "Dedza", country: "MW" },
  { name: "Mchinji", country: "MW" }, { name: "Nkhotakota", country: "MW" }, { name: "Chikwawa", country: "MW" },
  { name: "Thyolo", country: "MW" }, { name: "Mulanje", country: "MW" }, { name: "Phalombe", country: "MW" },
  { name: "Chiradzulu", country: "MW" }, { name: "Nsanje", country: "MW" }, { name: "Neno", country: "MW" },
  { name: "Karonga", country: "MW" }, { name: "Chitipa", country: "MW" }, { name: "Rumphi", country: "MW" },
  { name: "Nkhata Bay", country: "MW" }, { name: "Ntchisi", country: "MW" }, { name: "Dowa", country: "MW" },
  { name: "Ntcheu", country: "MW" }, { name: "Mponela", country: "MW" }, { name: "Monkey Bay", country: "MW" },
  { name: "Mzimba", country: "MW" }, { name: "Bwaila", country: "MW" }, { name: "Golomoti", country: "MW" },
  { name: "Chipoka", country: "MW" }, { name: "Likoma", country: "MW" }, { name: "Chizumulu", country: "MW" },
];

// ─────────────────────────────────────────────────────────────────────────────
// EXPERIENCE LEVELS (5)
// ─────────────────────────────────────────────────────────────────────────────
const EXPERIENCE_LEVELS = [
  { name: "Débutant (0–1 an)", nameEn: "Entry Level", slug: "entry-level", order: 1, minYears: 0, maxYears: 1 },
  { name: "Junior (1–3 ans)", nameEn: "Junior", slug: "junior", order: 2, minYears: 1, maxYears: 3 },
  { name: "Confirmé (3–5 ans)", nameEn: "Mid-Level", slug: "mid-level", order: 3, minYears: 3, maxYears: 5 },
  { name: "Senior (5–10 ans)", nameEn: "Senior", slug: "senior", order: 4, minYears: 5, maxYears: 10 },
  { name: "Expert (10+ ans)", nameEn: "Expert", slug: "expert", order: 5, minYears: 10, maxYears: null },
];

// ─────────────────────────────────────────────────────────────────────────────
// EDUCATION LEVELS (9)
// ─────────────────────────────────────────────────────────────────────────────
const EDUCATION_LEVELS = [
  { name: "Aucun diplôme", nameEn: "No Degree", slug: "none", order: 1 },
  { name: "BEPC / Brevet", nameEn: "Junior Certificate", slug: "bepc", order: 2 },
  { name: "Baccalauréat", nameEn: "High School Diploma", slug: "baccalaureat", order: 3 },
  { name: "BTS / DUT (Bac+2)", nameEn: "Associate Degree", slug: "bts-dut", order: 4 },
  { name: "Licence (Bac+3)", nameEn: "Bachelor's Degree", slug: "licence", order: 5 },
  { name: "Maîtrise (Bac+4)", nameEn: "Bachelor's with Honours", slug: "maitrise", order: 6 },
  { name: "Master (Bac+5)", nameEn: "Master's Degree", slug: "master", order: 7 },
  { name: "Doctorat (Bac+8)", nameEn: "PhD", slug: "doctorat", order: 8 },
  { name: "Diplôme professionnel", nameEn: "Professional Certificate", slug: "professionnel", order: 9 },
];

// ─────────────────────────────────────────────────────────────────────────────
// CONTRACT TYPES (7)
// ─────────────────────────────────────────────────────────────────────────────
const CONTRACT_TYPES = [
  { name: "CDI", nameEn: "Permanent Contract", slug: "cdi" },
  { name: "CDD", nameEn: "Fixed-Term Contract", slug: "cdd" },
  { name: "Stage", nameEn: "Internship", slug: "stage" },
  { name: "Alternance", nameEn: "Apprenticeship", slug: "alternance" },
  { name: "Freelance / Mission", nameEn: "Freelance", slug: "freelance" },
  { name: "Temps partiel", nameEn: "Part-Time", slug: "temps-partiel" },
  { name: "Bénévolat", nameEn: "Volunteer", slug: "benevolat" },
];

// ─────────────────────────────────────────────────────────────────────────────
// JOB TEMPLATES (17)
// ─────────────────────────────────────────────────────────────────────────────
const JOB_TEMPLATES = [
  {
    title: "Développeur Full Stack",
    description: "Nous recherchons un développeur Full Stack pour rejoindre notre équipe et contribuer au développement de nos produits digitaux.",
    suggestedSkills: ["JavaScript", "TypeScript", "React", "Node.js", "PostgreSQL", "Docker", "Git"],
    sector: "Technologie & Numérique",
  },
  {
    title: "Data Analyst",
    description: "Analyser les données de l'entreprise pour produire des insights stratégiques et des tableaux de bord.",
    suggestedSkills: ["SQL", "Python", "Pandas", "Power BI", "Excel avancé"],
    sector: "Technologie & Numérique",
  },
  {
    title: "Comptable",
    description: "Gérer la comptabilité générale, établir les états financiers et veiller au respect des obligations fiscales.",
    suggestedSkills: ["Comptabilité générale", "SYSCOHADA", "Excel avancé", "SAP", "Odoo"],
    sector: "Finance & Banque",
  },
  {
    title: "Responsable RH",
    description: "Piloter la politique RH de l'entreprise : recrutement, formation, gestion des carrières et administration du personnel.",
    suggestedSkills: ["Recrutement", "Paie & Administration du personnel", "Management d'équipe", "Droit du travail"],
    sector: "Ressources Humaines",
  },
  {
    title: "Chargé de projet ONG",
    description: "Coordonner la mise en œuvre d'un projet de développement en assurant le suivi-évaluation et les relations bailleurs.",
    suggestedSkills: ["Suivi-évaluation (M&E)", "Rédaction de rapports bailleurs", "Gestion de projet", "Logframe / LFA"],
    sector: "ONG & Humanitaire",
  },
  {
    title: "Commercial B2B",
    description: "Développer le portefeuille clients entreprises, négocier les contrats et atteindre les objectifs de vente.",
    suggestedSkills: ["Vente & Commerce", "Négociation", "Salesforce", "Communication", "Anglais professionnel"],
    sector: "Commerce & Distribution",
  },
  {
    title: "Infirmier(ère)",
    description: "Assurer les soins aux patients, suivre les traitements et collaborer avec l'équipe médicale.",
    suggestedSkills: ["Soins infirmiers", "Pharmacologie", "Communication"],
    sector: "Santé & Médical",
  },
  {
    title: "Ingénieur Génie Civil",
    description: "Superviser les travaux de construction, coordonner les équipes terrain et veiller au respect des normes techniques.",
    suggestedSkills: ["Génie civil", "AutoCAD", "Conduite de chantier", "Gestion de projet"],
    sector: "BTP & Immobilier",
  },
  {
    title: "Ingénieur Systèmes & Réseaux",
    description: "Administrer l'infrastructure informatique, gérer la sécurité réseau et assurer la disponibilité des systèmes.",
    suggestedSkills: ["Linux", "Nginx", "Cybersécurité", "Docker", "CI/CD"],
    sector: "Technologie & Numérique",
  },
  {
    title: "Community Manager",
    description: "Animer les réseaux sociaux de l'entreprise, créer du contenu engageant et développer la communauté en ligne.",
    suggestedSkills: ["Community Management", "Réseaux sociaux & Influence", "SEO / SEA", "Rédaction professionnelle"],
    sector: "Médias & Communication",
  },
  {
    title: "Auditeur Interne",
    description: "Évaluer les processus internes, identifier les risques et formuler des recommandations d'amélioration.",
    suggestedSkills: ["Audit interne", "Audit & Compliance", "IFRS", "Analyse financière"],
    sector: "Finance & Banque",
  },
  {
    title: "Responsable Logistique",
    description: "Organiser les flux de marchandises, gérer les stocks et optimiser la chaîne logistique.",
    suggestedSkills: ["Supply Chain", "Logistique & Supply Chain", "Dédouanement", "Excel avancé"],
    sector: "Transport & Logistique",
  },
  {
    title: "UX/UI Designer",
    description: "Concevoir des interfaces utilisateurs intuitives et attrayantes pour les produits digitaux de l'entreprise.",
    suggestedSkills: ["Figma", "Adobe XD", "UX/UI Design", "Photoshop"],
    sector: "Technologie & Numérique",
  },
  {
    title: "Ingénieur Pétrole & Gaz",
    description: "Participer aux opérations d'exploration et de production pétrolière sur le terrain ou en bureau d'études.",
    suggestedSkills: ["Pétrole & Gaz", "Géologie & Mines", "HSSE", "AutoCAD"],
    sector: "Énergie & Mines",
  },
  {
    title: "Juriste d'entreprise",
    description: "Conseiller la direction sur les aspects juridiques, rédiger les contrats et assurer la conformité réglementaire.",
    suggestedSkills: ["Droit des affaires", "OHADA", "Rédaction professionnelle", "Français professionnel"],
    sector: "Juridique & Conseil",
  },
  {
    title: "Formateur / Trainer",
    description: "Concevoir et animer des sessions de formation professionnelle pour développer les compétences des collaborateurs.",
    suggestedSkills: ["Formation professionnelle", "Pédagogie", "Communication", "Gestion de projet"],
    sector: "Éducation & Formation",
  },
  {
    title: "Technicien de Maintenance",
    description: "Assurer la maintenance préventive et corrective des équipements industriels pour garantir leur disponibilité.",
    suggestedSkills: ["Maintenance industrielle", "Qualité & HSE", "ISO 9001"],
    sector: "Industrie & Production",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// HELPER — Structured Resume Version
// ─────────────────────────────────────────────────────────────────────────────
async function seedResumeVersion(
  candidateId: string,
  profile: {
    label: string;
    versionNumber: number;
    firstName: string; lastName: string; title: string;
    phone: string; city: string; country: string; summary: string;
    skills: Array<{ name: string; level: string }>;
    experiences: Array<{
      title: string; company: string; location: string;
      startDate: string; endDate: string | null;
      isCurrent: boolean; description: string;
    }>;
    educations: Array<{
      degree: string; institution: string; fieldOfStudy: string;
      startDate: string; endDate: string | null; isCurrent: boolean;
    }>;
  }
) {
  const existing = await prisma.resumeVersion.findFirst({
    where: { candidateId, versionNumber: profile.versionNumber },
  });
  if (existing) return existing;

  const rv = await prisma.resumeVersion.create({
    data: {
      candidateId,
      versionNumber: profile.versionNumber,
      label: profile.label,
      status: "PUBLISHED",
      style: "CLASSIC",
      templateKey: "default",
      lang: "FR",
      isDefault: true,
      publishedAt: new Date(),
      cvScore: 85,
    },
  });

  await prisma.resumeSection.create({
    data: {
      resumeVersionId: rv.id, type: "PERSONAL_INFO", order: 0, isVisible: true,
      data: {
        firstName: profile.firstName, lastName: profile.lastName,
        title: profile.title, phone: profile.phone,
        city: profile.city, country: profile.country, summary: profile.summary,
      },
    },
  });

  if (profile.experiences.length > 0) {
    await prisma.resumeSection.create({
      data: { resumeVersionId: rv.id, type: "EXPERIENCE", order: 1, isVisible: true, data: { items: profile.experiences } },
    });
  }

  if (profile.educations.length > 0) {
    await prisma.resumeSection.create({
      data: { resumeVersionId: rv.id, type: "EDUCATION", order: 2, isVisible: true, data: { items: profile.educations } },
    });
  }

  if (profile.skills.length > 0) {
    await prisma.resumeSection.create({
      data: { resumeVersionId: rv.id, type: "SKILLS", order: 3, isVisible: true, data: { items: profile.skills } },
    });
  }

  return rv;
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────────────────
async function main() {
  console.log("🌱 Starting seed...");

  // Sectors
  console.log("  → Seeding sectors...");
  for (const s of SECTORS) {
    await prisma.sector.upsert({
      where: { slug: slug(s.name) },
      update: { name: s.name, icon: s.icon },
      create: { name: s.name, slug: slug(s.name), icon: s.icon },
    });
  }

  // Job Categories
  console.log("  → Seeding job categories...");
  for (const c of JOB_CATEGORIES) {
    const sector = await prisma.sector.findUnique({ where: { slug: slug(c.sector) } });
    if (!sector) continue;
    await prisma.jobCategory.upsert({
      where: { slug: slug(c.name) },
      update: { name: c.name, sectorId: sector.id },
      create: { name: c.name, slug: slug(c.name), sectorId: sector.id },
    });
  }

  // Skills
  console.log("  → Seeding skills...");
  for (const skillName of SKILLS) {
    await prisma.skill.upsert({
      where: { slug: slug(skillName) },
      update: { name: skillName },
      create: { name: skillName, slug: slug(skillName) },
    });
  }

  // Countries
  console.log("  → Seeding countries...");
  for (const c of COUNTRIES) {
    await prisma.country.upsert({
      where: { isoCode: c.isoCode },
      update: { name: c.name, nameEn: c.nameEn, slug: slug(c.name), continent: c.continent, continentEn: c.continentEn, currency: c.currency, phoneCode: c.phoneCode, isActive: true },
      create: {
        name: c.name,
        nameEn: c.nameEn,
        slug: slug(c.name),
        isoCode: c.isoCode,
        continent: c.continent,
        continentEn: c.continentEn,
        currency: c.currency,
        phoneCode: c.phoneCode,
        isActive: true,
      },
    });
  }

  // Cities
  console.log("  → Seeding cities...");
  for (const city of CITIES) {
    const country = await prisma.country.findUnique({ where: { isoCode: city.country } });
    if (!country) continue;
    await prisma.city.upsert({
      where: { slug_countryId: { slug: slug(city.name), countryId: country.id } },
      update: { name: city.name, isActive: true },
      create: { name: city.name, slug: slug(city.name), countryId: country.id, isActive: true },
    });
  }

  // Experience Levels
  console.log("  → Seeding experience levels...");
  for (const el of EXPERIENCE_LEVELS) {
    await prisma.experienceLevel.upsert({
      where: { slug: el.slug },
      update: { name: el.name, nameEn: el.nameEn, order: el.order, minYears: el.minYears, maxYears: el.maxYears },
      create: el,
    });
  }

  // Education Levels
  console.log("  → Seeding education levels...");
  for (const el of EDUCATION_LEVELS) {
    await prisma.educationLevel.upsert({
      where: { slug: el.slug },
      update: { name: el.name, nameEn: el.nameEn, order: el.order },
      create: el,
    });
  }

  // Contract Types
  console.log("  → Seeding contract types...");
  for (const ct of CONTRACT_TYPES) {
    await prisma.contractType.upsert({
      where: { slug: ct.slug },
      update: { name: ct.name, nameEn: ct.nameEn },
      create: ct,
    });
  }

  // Job Templates
  console.log("  → Seeding job templates...");
  for (const t of JOB_TEMPLATES) {
    const sector = await prisma.sector.findUnique({ where: { slug: slug(t.sector) } });
    await prisma.jobTemplate.upsert({
      where: { slug: slug(t.title) },
      update: {
        title: t.title,
        description: t.description,
        suggestedSkills: t.suggestedSkills,
        sectorId: sector?.id ?? null,
      },
      create: {
        title: t.title,
        slug: slug(t.title),
        description: t.description,
        suggestedSkills: t.suggestedSkills,
        sectorId: sector?.id ?? null,
      },
    });
  }

  // Super Admin
  console.log("  → Seeding super admin...");
  const superAdminPwd = await bcrypt.hash("SuperAdmin2026!", 12);
  await prisma.user.upsert({
    where: { email: "superadmin@recr8t.com" },
    update: {},
    create: {
      email: "superadmin@recr8t.com",
      name: "Super Admin",
      password: superAdminPwd,
      role: UserRole.SUPER_ADMIN,
      emailVerified: new Date(),
    },
  });

  // ─────────────────────────────────────────────
  // PLANS
  // ─────────────────────────────────────────────
  console.log("  → Seeding plans...");
  const planFree = await prisma.plan.upsert({
    where: { name: "FREE" },
    update: {},
    create: {
      name: "FREE",
      maxActiveJobs: 3,
      hasCvtheque: false,
      hasAdvancedAnalytics: false,
      hasPriorityAlert: false,
      priceMonthly: 0,
      priceYearly: 0,
    },
  });

  const planPro = await prisma.plan.upsert({
    where: { name: "PRO" },
    update: {},
    create: {
      name: "PRO",
      maxActiveJobs: -1,
      hasCvtheque: true,
      hasAdvancedAnalytics: true,
      hasPriorityAlert: true,
      priceMonthly: 49900,
      priceYearly: 499000,
    },
  });

  await prisma.plan.upsert({
    where: { name: "ENTERPRISE" },
    update: {},
    create: {
      name: "ENTERPRISE",
      maxActiveJobs: -1,
      hasCvtheque: true,
      hasAdvancedAnalytics: true,
      hasPriorityAlert: true,
      priceMonthly: 149900,
      priceYearly: 1499000,
    },
  });

  // ─────────────────────────────────────────────
  // ADMIN USER
  // ─────────────────────────────────────────────
  console.log("  → Seeding admin user...");
  const defaultPwd = await bcrypt.hash("Azerty123", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@recr8t.com" },
    update: {},
    create: {
      email: "admin@recr8t.com",
      name: "Admin Recr8t",
      password: defaultPwd,
      role: UserRole.ADMIN,
      emailVerified: new Date(),
    },
  });

  await prisma.adminPermissions.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      userId: adminUser.id,
      canVerifyCompanies: true,
      canVerifyKyc: true,
      canModerateJobs: true,
      canManageUsers: true,
      canManageTaxonomy: true,
      canAwardBadges: true,
      canViewAnalytics: true,
    },
  });

  // ─────────────────────────────────────────────
  // COMPANY USERS + COMPANIES
  // ─────────────────────────────────────────────
  console.log("  → Seeding companies...");

  // Lookup reference data
  const cameroun = await prisma.country.findUnique({ where: { isoCode: "CM" } });
  const douala = cameroun ? await prisma.city.findFirst({ where: { name: "Douala", countryId: cameroun.id } }) : null;
  const techSector = await prisma.sector.findUnique({ where: { slug: "technologie-and-numerique" } });
  const financeSector = await prisma.sector.findUnique({ where: { slug: "finance-and-banque" } });

  // Company 1 — TechCorp (PRO plan, VERIFIED)
  const techOwner = await prisma.user.upsert({
    where: { email: "techcorp@recr8t.com" },
    update: {},
    create: {
      email: "techcorp@recr8t.com",
      name: "Marie Dupont",
      password: defaultPwd,
      role: UserRole.COMPANY_MEMBER,
      emailVerified: new Date(),
    },
  });

  let techCompany = await prisma.company.findFirst({ where: { slug: "techcorp-solutions" } });
  if (!techCompany) {
    techCompany = await prisma.company.create({
      data: {
        name: "TechCorp Solutions",
        slug: "techcorp-solutions",
        type: CompanyType.GRANDE_ENTREPRISE,
        size: CompanySize.SIZE_51_200,
        status: CompanyStatus.VERIFIED,
        countryId: cameroun?.id ?? undefined,
        cityId: douala?.id ?? undefined,
        sectorId: techSector?.id ?? undefined,
        description: "Leader africain des solutions technologiques innovantes.",
        website: "https://techcorp.example.com",
        members: {
          create: {
            userId: techOwner.id,
            role: "OWNER",
          },
        },
      },
    });
  }

  // Assign PRO subscription
  await prisma.subscription.upsert({
    where: { companyId: techCompany.id },
    update: {},
    create: {
      companyId: techCompany.id,
      planId: planPro.id,
      status: "ACTIVE",
    },
  });

  // Company 2 — FinancePlus (FREE plan, VERIFIED)
  const financeOwner = await prisma.user.upsert({
    where: { email: "financeplus@recr8t.com" },
    update: {},
    create: {
      email: "financeplus@recr8t.com",
      name: "Jean Kamga",
      password: defaultPwd,
      role: UserRole.COMPANY_MEMBER,
      emailVerified: new Date(),
    },
  });

  let financeCompany = await prisma.company.findFirst({ where: { slug: "financeplus-group" } });
  if (!financeCompany) {
    financeCompany = await prisma.company.create({
      data: {
        name: "FinancePlus Group",
        slug: "financeplus-group",
        type: CompanyType.PME,
        size: CompanySize.SIZE_11_50,
        status: CompanyStatus.VERIFIED,
        countryId: cameroun?.id ?? undefined,
        cityId: douala?.id ?? undefined,
        sectorId: financeSector?.id ?? undefined,
        description: "Cabinet de conseil financier et d'audit pour les PME africaines.",
        members: {
          create: {
            userId: financeOwner.id,
            role: "OWNER",
          },
        },
      },
    });
  }

  await prisma.subscription.upsert({
    where: { companyId: financeCompany.id },
    update: {},
    create: {
      companyId: financeCompany.id,
      planId: planFree.id,
      status: "ACTIVE",
    },
  });

  // ─────────────────────────────────────────────
  // CANDIDATE USERS
  // ─────────────────────────────────────────────
  console.log("  → Seeding candidates...");

  const skillReact = await prisma.skill.findUnique({ where: { slug: "react" } });
  const skillTs = await prisma.skill.findUnique({ where: { slug: "typescript" } });
  const skillNode = await prisma.skill.findUnique({ where: { slug: "nodejs" } });
  const skillPython = await prisma.skill.findUnique({ where: { slug: "python" } });
  const skillCompta = await prisma.skill.findUnique({ where: { slug: "comptabilite-generale" } });

  const skillFigma = await prisma.skill.findUnique({ where: { slug: "figma" } });
  const skillDocker = await prisma.skill.findUnique({ where: { slug: "docker" } });
  const skillPostgres = await prisma.skill.findUnique({ where: { slug: "postgresql" } });

  const candidateUsers = [
    {
      email: "alice@candidate.com",
      firstName: "Alice",
      lastName: "Menguele",
      title: "Développeuse Full Stack | React · Node.js · TypeScript",
      skills: [skillReact?.id, skillTs?.id, skillNode?.id].filter(Boolean) as string[],
    },
    {
      email: "bob@candidate.com",
      firstName: "Bob",
      lastName: "Nkolo",
      title: "Data Scientist | Python · Machine Learning · Power BI",
      skills: [skillPython?.id].filter(Boolean) as string[],
    },
    {
      email: "claire@candidate.com",
      firstName: "Claire",
      lastName: "Ateba",
      title: "Comptable certifiée OHADA | SYSCOHADA · Excel · SAP",
      skills: [skillCompta?.id].filter(Boolean) as string[],
    },
    {
      email: "david@candidate.com",
      firstName: "David",
      lastName: "Owona",
      title: "UX/UI Designer | Figma · Design Systems",
      skills: [skillFigma?.id].filter(Boolean) as string[],
    },
    {
      email: "emma@candidate.com",
      firstName: "Emma",
      lastName: "Biya",
      title: "Staff Engineer | Next.js · TypeScript · PostgreSQL · Docker",
      skills: [skillReact?.id, skillTs?.id, skillNode?.id, skillPostgres?.id, skillDocker?.id].filter(Boolean) as string[],
    },
  ];

  for (const cd of candidateUsers) {
    const user = await prisma.user.upsert({
      where: { email: cd.email },
      update: {},
      create: {
        email: cd.email,
        name: `${cd.firstName} ${cd.lastName}`,
        password: defaultPwd,
        role: UserRole.CANDIDATE,
        emailVerified: new Date(),
      },
    });

    const existing = await prisma.candidate.findUnique({ where: { userId: user.id } });
    if (!existing) {
      const candidate = await prisma.candidate.create({
        data: {
          userId: user.id,
          firstName: cd.firstName,
          lastName: cd.lastName,
          title: cd.title,
          kycStatus: "VERIFIED",
          completenessScore: 80,
          isAvailable: true,
          countryId: cameroun?.id ?? undefined,
          cityId: douala?.id ?? undefined,
        },
      });

      // Add skills
      for (const skillId of cd.skills) {
        await prisma.candidateSkill.upsert({
          where: { candidateId_skillId: { candidateId: candidate.id, skillId } },
          update: {},
          create: { candidateId: candidate.id, skillId },
        });
      }

      // Structured CVs are seeded separately via seedStructuredCv()
    }
  }

  // ─────────────────────────────────────────────
  // SAMPLE PUBLISHED JOBS
  // ─────────────────────────────────────────────
  console.log("  → Seeding sample jobs...");

  const contractCdi = await prisma.contractType.findUnique({ where: { slug: "cdi" } });
  const jobCatDev = await prisma.jobCategory.findUnique({ where: { slug: "developpement-web" } });
  const jobCatCompta = await prisma.jobCategory.findUnique({ where: { slug: "comptabilite-and-audit" } });
  const expLevelSenior = await prisma.experienceLevel.findUnique({ where: { slug: "senior" } });
  const expLevelMid = await prisma.experienceLevel.findUnique({ where: { slug: "mid-level" } });
  const techMember = await prisma.companyMember.findFirst({ where: { companyId: techCompany.id, role: "OWNER" } });
  const financeMember = await prisma.companyMember.findFirst({ where: { companyId: financeCompany.id, role: "OWNER" } });

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 55);

  const publishedAt = new Date();
  publishedAt.setDate(publishedAt.getDate() - 5);

  const job1Slug = `developpeur-full-stack-techcorp-solutions-a1b2c3`;
  let job1 = await prisma.job.findUnique({ where: { slug: job1Slug } });
  if (!job1 && cameroun && contractCdi && jobCatDev && techMember && expLevelSenior) {
    job1 = await prisma.job.create({
      data: {
        title: "Développeur Full Stack",
        slug: job1Slug,
        description: "<p>Rejoignez notre équipe tech pour construire les produits digitaux de demain en Afrique.</p>",
        missions: "<ul><li>Développer des features Next.js + Node.js</li><li>Maintenir les APIs REST</li><li>Code review</li></ul>",
        requirements: "<ul><li>3+ ans d'expérience React/Node.js</li><li>Maîtrise de TypeScript</li></ul>",
        contractType: { connect: { id: contractCdi.id } },
        jobCategory: { connect: { id: jobCatDev.id } },
        experienceLevel: { connect: { id: expLevelSenior.id } },
        country: { connect: { id: cameroun.id } },
        ...(douala ? { city: { connect: { id: douala.id } } } : {}),
        company: { connect: { id: techCompany.id } },
        author: { connect: { id: techMember.userId } },
        status: "PUBLISHED",
        publishedAt,
        expiresAt,
        lang: "FR",
        isRemote: true,
        viewCount: 47,
      },
    });

    if (skillReact) await prisma.jobSkill.create({ data: { jobId: job1.id, skillId: skillReact.id, isRequired: true } });
    if (skillTs) await prisma.jobSkill.create({ data: { jobId: job1.id, skillId: skillTs.id, isRequired: true } });
    if (skillNode) await prisma.jobSkill.create({ data: { jobId: job1.id, skillId: skillNode.id, isRequired: false } });
  }

  const job2Slug = `comptable-senior-financeplus-group-d4e5f6`;
  let job2 = await prisma.job.findUnique({ where: { slug: job2Slug } });
  if (!job2 && cameroun && contractCdi && jobCatCompta && financeMember && expLevelSenior) {
    job2 = await prisma.job.create({
      data: {
        title: "Comptable Senior",
        slug: job2Slug,
        description: "<p>Nous recherchons un comptable expérimenté OHADA pour piloter notre département financier.</p>",
        missions: "<ul><li>Établir les états financiers</li><li>Gérer la fiscalité</li></ul>",
        requirements: "<ul><li>5+ ans d'expérience comptabilité</li><li>Certification OHADA appréciée</li></ul>",
        contractType: { connect: { id: contractCdi.id } },
        jobCategory: { connect: { id: jobCatCompta.id } },
        experienceLevel: { connect: { id: expLevelSenior.id } },
        country: { connect: { id: cameroun.id } },
        ...(douala ? { city: { connect: { id: douala.id } } } : {}),
        company: { connect: { id: financeCompany.id } },
        author: { connect: { id: financeMember.userId } },
        status: "PUBLISHED",
        publishedAt,
        expiresAt,
        lang: "FR",
        isRemote: false,
        viewCount: 23,
      },
    });

    if (skillCompta) await prisma.jobSkill.create({ data: { jobId: job2.id, skillId: skillCompta.id, isRequired: true } });
  }

  // ─────────────────────────────────────────────
  // STRUCTURED RESUME VERSIONS + APPLICATIONS
  // ─────────────────────────────────────────────
  console.log("  → Seeding resume versions and applications...");

  const alice = await prisma.candidate.findFirst({ where: { user: { email: "alice@candidate.com" } } });
  const bob   = await prisma.candidate.findFirst({ where: { user: { email: "bob@candidate.com" } } });
  const claire = await prisma.candidate.findFirst({ where: { user: { email: "claire@candidate.com" } } });

  // Alice — version 1 (envoyée pour candidature) + version 2 (nouvelle, non encore utilisée)
  let aliceRv1 = null;
  let aliceRv2 = null;
  if (alice) {
    aliceRv1 = await seedResumeVersion(alice.id, {
      label: "CV Développeuse Full Stack", versionNumber: 1,
      firstName: "Alice", lastName: "Menguele",
      title: "Développeuse Full Stack | React · Node.js · TypeScript",
      phone: "+237 677 000 001", city: "Douala", country: "Cameroun",
      summary: "Développeuse passionnée avec 4 ans d'expérience en React et Node.js. Spécialisée dans les applications web performantes et scalables.",
      skills: [
        { name: "React", level: "EXPERT" },
        { name: "TypeScript", level: "ADVANCED" },
        { name: "Node.js", level: "ADVANCED" },
        { name: "PostgreSQL", level: "INTERMEDIATE" },
        { name: "Docker", level: "INTERMEDIATE" },
      ],
      experiences: [
        {
          title: "Développeuse Full Stack", company: "TechCorp Solutions",
          location: "Douala, Cameroun", startDate: "2022-01-01",
          endDate: null, isCurrent: true,
          description: "<ul><li>Développement Next.js 15</li><li>Optimisation APIs REST PostgreSQL</li><li>Code review et mentoring</li></ul>",
        },
        {
          title: "Développeuse Frontend", company: "StartupCam",
          location: "Yaoundé, Cameroun", startDate: "2020-06-01",
          endDate: "2021-12-31", isCurrent: false,
          description: "<ul><li>Intégration maquettes Figma</li><li>Tests unitaires Jest</li></ul>",
        },
      ],
      educations: [{
        degree: "Licence Informatique", institution: "Université de Douala",
        fieldOfStudy: "Génie Logiciel", startDate: "2017-09-01",
        endDate: "2020-06-30", isCurrent: false,
      }],
    });

    // Version 2 : draft amélioré, pas encore utilisé en candidature
    const existing2 = await prisma.resumeVersion.findFirst({ where: { candidateId: alice.id, versionNumber: 2 } });
    if (!existing2) {
      aliceRv2 = await prisma.resumeVersion.create({
        data: {
          candidateId: alice.id,
          parentResumeId: aliceRv1.id,
          versionNumber: 2,
          label: "CV Développeuse Full Stack — v2 (amélioré)",
          status: "DRAFT",
          style: "ANGLOSAXON",
          templateKey: "modern",
          lang: "EN",
          isDefault: false,
          cvScore: 90,
        },
      });
    }
  }

  // Bob — version unique
  let bobRv1 = null;
  if (bob) {
    bobRv1 = await seedResumeVersion(bob.id, {
      label: "CV Data Scientist", versionNumber: 1,
      firstName: "Bob", lastName: "Nkolo",
      title: "Data Scientist | Python · Machine Learning · Power BI",
      phone: "+237 677 000 002", city: "Douala", country: "Cameroun",
      summary: "Data Scientist avec 3 ans d'expérience. Expert Python et visualisation de données.",
      skills: [
        { name: "Python", level: "EXPERT" },
        { name: "Machine Learning", level: "ADVANCED" },
        { name: "Pandas", level: "ADVANCED" },
        { name: "Power BI", level: "INTERMEDIATE" },
        { name: "SQL", level: "INTERMEDIATE" },
      ],
      experiences: [{
        title: "Data Scientist", company: "AnalyticsCam",
        location: "Douala, Cameroun", startDate: "2021-03-01",
        endDate: null, isCurrent: true,
        description: "<ul><li>Modèles de prédiction retail</li><li>Dashboards Power BI équipes métier</li></ul>",
      }],
      educations: [{
        degree: "Master Data Science", institution: "École Polytechnique de Yaoundé",
        fieldOfStudy: "Intelligence Artificielle", startDate: "2019-09-01",
        endDate: "2021-06-30", isCurrent: false,
      }],
    });
  }

  // Claire — version unique
  let claireRv1 = null;
  if (claire) {
    claireRv1 = await seedResumeVersion(claire.id, {
      label: "CV Comptable OHADA", versionNumber: 1,
      firstName: "Claire", lastName: "Ateba",
      title: "Comptable certifiée OHADA | SYSCOHADA · Excel · SAP",
      phone: "+237 677 000 003", city: "Douala", country: "Cameroun",
      summary: "Comptable expérimentée avec 6 ans de pratique en comptabilité SYSCOHADA et gestion financière de PME.",
      skills: [
        { name: "Comptabilité générale", level: "EXPERT" },
        { name: "SYSCOHADA", level: "EXPERT" },
        { name: "Excel avancé", level: "ADVANCED" },
        { name: "SAP", level: "INTERMEDIATE" },
        { name: "Audit interne", level: "INTERMEDIATE" },
      ],
      experiences: [{
        title: "Comptable Senior", company: "FinancePlus Group",
        location: "Douala, Cameroun", startDate: "2018-01-01",
        endDate: null, isCurrent: true,
        description: "<ul><li>Comptabilité générale et analytique</li><li>Bilans et déclarations fiscales mensuelles</li></ul>",
      }],
      educations: [{
        degree: "BTS Comptabilité-Gestion", institution: "IUT de Douala",
        fieldOfStudy: "Comptabilité", startDate: "2016-09-01",
        endDate: "2018-06-30", isCurrent: false,
      }],
    });
  }

  // Applications — pointent vers la VERSION utilisée au moment de la candidature
  // Alice → job1 avec resumeVersion v1 (SHORTLISTED)
  if (job1 && alice && aliceRv1) {
    const existingApp = await prisma.application.findFirst({ where: { candidateId: alice.id, jobId: job1.id } });
    if (!existingApp) {
      const app = await prisma.application.create({
        data: { candidateId: alice.id, jobId: job1.id, resumeVersionId: aliceRv1.id, status: "SHORTLISTED" },
      });
      await prisma.applicationStatusHistory.createMany({
        data: [
          { applicationId: app.id, toStatus: "SUBMITTED", changedById: techMember!.userId },
          { applicationId: app.id, fromStatus: "SUBMITTED", toStatus: "SHORTLISTED", changedById: techMember!.userId, note: "Profil très correspondant" },
        ],
      });
    }
  }

  // Bob → job1 avec resumeVersion v1 (SUBMITTED)
  if (job1 && bob && bobRv1) {
    const existingApp = await prisma.application.findFirst({ where: { candidateId: bob.id, jobId: job1.id } });
    if (!existingApp) {
      const app = await prisma.application.create({
        data: { candidateId: bob.id, jobId: job1.id, resumeVersionId: bobRv1.id, status: "SUBMITTED" },
      });
      await prisma.applicationStatusHistory.create({
        data: { applicationId: app.id, toStatus: "SUBMITTED", changedById: techMember!.userId },
      });
    }
  }

  // Claire → job2 avec resumeVersion v1 (SUBMITTED)
  if (job2 && claire && claireRv1) {
    const existingApp = await prisma.application.findFirst({ where: { candidateId: claire.id, jobId: job2.id } });
    if (!existingApp) {
      const app = await prisma.application.create({
        data: { candidateId: claire.id, jobId: job2.id, resumeVersionId: claireRv1.id, status: "SUBMITTED" },
      });
      await prisma.applicationStatusHistory.create({
        data: { applicationId: app.id, toStatus: "SUBMITTED", changedById: financeMember!.userId },
      });
    }
  }

  // ─────────────────────────────────────────────
  // DAVID — CV DRAFT uniquement (score faible)
  // ─────────────────────────────────────────────
  const david = await prisma.candidate.findFirst({ where: { user: { email: "david@candidate.com" } } });
  if (david) {
    const existingDraftDavid = await prisma.resumeVersion.findFirst({ where: { candidateId: david.id } });
    if (!existingDraftDavid) {
      const davidRv = await prisma.resumeVersion.create({
        data: {
          candidateId: david.id,
          versionNumber: 1,
          label: "Mon CV UX Designer",
          status: "DRAFT",
          style: "CLASSIC",
          templateKey: "default",
          lang: "FR",
          isDefault: true,
          cvScore: 35,
        },
      });
      await prisma.resumeSection.create({
        data: {
          resumeVersionId: davidRv.id,
          type: "PERSONAL_INFO",
          order: 0,
          isVisible: true,
          data: {
            firstName: "David",
            lastName: "Owona",
            title: "UX/UI Designer",
            phone: "+237 677 000 004",
            location: "Douala, Cameroun",
          },
        },
      });
    }
  }

  // ─────────────────────────────────────────────
  // EMMA — CV PUBLISHED, toutes sections, score 98%
  // ─────────────────────────────────────────────
  const emma = await prisma.candidate.findFirst({ where: { user: { email: "emma@candidate.com" } } });
  if (emma) {
    const existingEmmaRv = await prisma.resumeVersion.findFirst({ where: { candidateId: emma.id } });
    if (!existingEmmaRv) {
      const emmaRv = await prisma.resumeVersion.create({
        data: {
          candidateId: emma.id,
          versionNumber: 1,
          label: "CV Staff Engineer",
          status: "PUBLISHED",
          style: "ANGLOSAXON",
          templateKey: "executive",
          lang: "EN",
          isDefault: true,
          cvScore: 98,
          publishedAt: new Date(),
        },
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sections: Array<{ type: string; order: number; data: any }> = [
        {
          type: "PERSONAL_INFO", order: 0,
          data: {
            firstName: "Emma", lastName: "Biya",
            title: "Staff Software Engineer",
            email: "emma@candidate.com",
            phone: "+237 677 000 005",
            location: "Douala, Cameroun",
            linkedinUrl: "https://linkedin.com/in/emmabiya",
            githubUrl: "https://github.com/emmabiya",
          },
        },
        {
          type: "SUMMARY", order: 1,
          data: { content: "<p>Staff Engineer avec 10 ans d'expérience en architecture Next.js, TypeScript, PostgreSQL et systèmes distribués. Mentore des équipes de 15+ ingénieurs. Passionnée par les produits SaaS scalables à fort impact.</p>" },
        },
        {
          type: "SKILLS", order: 2,
          data: {
            items: [
              { id: "s1", name: "TypeScript", level: "EXPERT" },
              { id: "s2", name: "Next.js", level: "EXPERT" },
              { id: "s3", name: "React", level: "EXPERT" },
              { id: "s4", name: "Node.js", level: "EXPERT" },
              { id: "s5", name: "PostgreSQL", level: "ADVANCED" },
              { id: "s6", name: "Docker", level: "ADVANCED" },
              { id: "s7", name: "GraphQL", level: "ADVANCED" },
              { id: "s8", name: "System Design", level: "EXPERT" },
            ],
          },
        },
        {
          type: "EXPERIENCE", order: 3,
          data: {
            items: [
              {
                id: "e1", title: "Staff Software Engineer", company: "Recr8t",
                location: "Remote", startDate: "2023-01-01", endDate: null, isCurrent: true,
                description: "<ul><li>Architecture et delivery du système de CV natif (Phase 1–10)</li><li>Leadership technique équipe 8 ingénieurs</li><li>Réduction P99 latency API de 850ms à 120ms</li></ul>",
              },
              {
                id: "e2", title: "Senior Software Engineer", company: "Africab",
                location: "Douala, Cameroun", startDate: "2020-03-01", endDate: "2022-12-31", isCurrent: false,
                description: "<ul><li>Développement plateforme logistics Next.js + GraphQL</li><li>Migration PostgreSQL vers architecture multi-tenant</li></ul>",
              },
              {
                id: "e3", title: "Full Stack Developer", company: "InnoCam",
                location: "Yaoundé, Cameroun", startDate: "2016-09-01", endDate: "2020-02-28", isCurrent: false,
                description: "<ul><li>Développement React + Node.js</li><li>Mise en place CI/CD GitHub Actions</li></ul>",
              },
            ],
          },
        },
        {
          type: "EDUCATION", order: 4,
          data: {
            items: [{
              id: "edu1", degree: "Master Informatique", institution: "Université de Yaoundé I",
              fieldOfStudy: "Génie Logiciel", startDate: "2014-09-01", endDate: "2016-06-30", isCurrent: false,
            }],
          },
        },
        {
          type: "LANGUAGES", order: 5,
          data: {
            items: [
              { id: "l1", language: "Français", level: "NATIVE" },
              { id: "l2", language: "Anglais", level: "C1" },
            ],
          },
        },
        {
          type: "CERTIFICATIONS", order: 6,
          data: {
            items: [
              { id: "c1", name: "AWS Solutions Architect Associate", issuer: "Amazon Web Services", date: "2022-06-01", credentialUrl: "https://aws.amazon.com/certification" },
              { id: "c2", name: "Google Professional Cloud Architect", issuer: "Google", date: "2023-03-01" },
            ],
          },
        },
        {
          type: "PROJECTS", order: 7,
          data: {
            items: [{
              id: "p1", title: "OpenATS",
              description: "<p>Moteur ATS open source basé sur Next.js, Prisma et PostgreSQL. 2500+ GitHub stars.</p>",
              url: "https://github.com/emmabiya/openats",
              technologies: ["Next.js", "TypeScript", "Prisma", "PostgreSQL"],
              startDate: "2023-06-01",
            }],
          },
        },
        {
          type: "ACHIEVEMENTS", order: 8,
          data: {
            items: [
              { id: "a1", title: "Speaker — AfricaTech Summit 2024", description: "Conférence sur les architectures SaaS scalables pour l'Afrique", date: "2024-11-15" },
              { id: "a2", title: "Top 1% GitHub Contributors Africa", description: "Classement basé sur contributions open source", date: "2024-01-01" },
            ],
          },
        },
        {
          type: "PORTFOLIO", order: 9,
          data: {
            items: [{ id: "pf1", title: "Portfolio Emma Biya", url: "https://emmabiya.dev" }],
          },
        },
      ];

      for (const s of sections) {
        await prisma.resumeSection.create({
          data: {
            resumeVersionId: emmaRv.id,
            type: s.type as never,
            order: s.order,
            isVisible: true,
            data: s.data,
          },
        });
      }
    }
  }

  // Supprimer la variable inutilisée pour éviter un warning TS
  void aliceRv2;

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
