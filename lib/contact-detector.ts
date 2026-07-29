const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

const PHONE_REGEX =
  /(\+?237|00237|(\+?2[0-9]{2})|0[0-9])[0-9\s\-().]{6,14}|\b(06|07|08)[0-9]{7,8}\b|\b\+?[0-9]{7,15}\b/g;

const BLOCKED_PHRASES = [
  /contactez[-\s]?(nous|moi)/i,
  /envoyez\s+(votre\s+)?cv\s+(à|au|par)/i,
  /send\s+(your\s+)?cv\s+to/i,
  /whatsapp/i,
  /cv\s+à\s+envoyer/i,
  /postuler\s+(par|via|à)/i,
  /apply\s+(by|via|to)/i,
  /email\s*(us|me|at)/i,
  /contact\s*(us|me)\s*(at|via)/i,
  /envoyer\s+(votre\s+)?dossier/i,
  /répondre\s+à\s+cet\s+email/i,
  /reply\s+to\s+this\s+email/i,
];

export interface DetectionResult {
  hasContact: boolean;
  type?: "email" | "phone" | "phrase";
  match?: string;
}

export function detectContact(text: string): DetectionResult {
  // Check for email addresses
  const emailMatch = text.match(EMAIL_REGEX);
  if (emailMatch) {
    return { hasContact: true, type: "email", match: emailMatch[0] };
  }

  // Check for blocked phrases before phone (to avoid false positives on phone patterns)
  for (const phrase of BLOCKED_PHRASES) {
    const phraseMatch = text.match(phrase);
    if (phraseMatch) {
      return { hasContact: true, type: "phrase", match: phraseMatch[0] };
    }
  }

  // Check for phone numbers (more permissive — last resort)
  const phoneMatch = text.match(PHONE_REGEX);
  if (phoneMatch) {
    // Filter out years (4-digit numbers like 2024) and short false positives
    const validPhone = phoneMatch.find((m) => {
      const digits = m.replace(/\D/g, "");
      return digits.length >= 7 && !/^(19|20)\d{2}$/.test(digits);
    });
    if (validPhone) {
      return { hasContact: true, type: "phone", match: validPhone };
    }
  }

  return { hasContact: false };
}

export function detectContactInJobFields(fields: {
  title?: string;
  description?: string;
  missions?: string;
  requirements?: string;
}): DetectionResult {
  const combined = [
    fields.title,
    fields.description,
    fields.missions,
    fields.requirements,
  ]
    .filter(Boolean)
    .join(" ");

  return detectContact(combined);
}
