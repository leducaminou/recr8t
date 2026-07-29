import {
  Body, Button, Container, Head, Heading, Html, Preview, Text, Section,
} from "@react-email/components";
import * as React from "react";

interface Props {
  firstName: string;
  jobTitle: string;
  companyName: string;
  newStatus: string;
  message: string;
  applicationId: string;
}

const STATUS_COLORS: Record<string, string> = {
  SHORTLISTED: "#3b82f6",
  INTERVIEW: "#f59e0b",
  HIRED: "#10b981",
  REJECTED: "#ef4444",
};

export function StatusChangedEmail({ firstName, jobTitle, companyName, newStatus, message, applicationId }: Props) {
  const url = `${process.env.NEXTAUTH_URL ?? "https://recr8t.com"}/candidate/applications/${applicationId}`;
  const color = STATUS_COLORS[newStatus] ?? "#6366f1";
  return (
    <Html><Head />
      <Preview>Mise à jour de votre candidature — {jobTitle}</Preview>
      <Body style={{ backgroundColor: "#f8fafc", fontFamily: "Inter, sans-serif" }}>
        <Container style={{ maxWidth: 520, margin: "40px auto", backgroundColor: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: "40px 32px" }}>
          <div style={{ width: 40, height: 4, backgroundColor: color, borderRadius: 4, marginBottom: 24 }} />
          <Heading style={{ fontSize: 20, color: "#0f172a", marginBottom: 8 }}>Mise à jour de candidature</Heading>
          <Text style={{ color: "#64748b", fontSize: 14, lineHeight: "22px" }}>
            Bonjour {firstName},<br /><br />
            Concernant votre candidature pour <strong style={{ color: "#0f172a" }}>"{jobTitle}"</strong> chez <strong style={{ color: "#0f172a" }}>{companyName}</strong> :
          </Text>
          <Text style={{ color, fontSize: 16, fontWeight: 600, margin: "16px 0" }}>{message}</Text>
          <Section style={{ marginTop: 20 }}>
            <Button href={url} style={{ backgroundColor: "#6366f1", color: "#fff", borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
              Voir le détail
            </Button>
          </Section>
          <Text style={{ color: "#94a3b8", fontSize: 12, marginTop: 32 }}>Recr8t · recr8t.com</Text>
        </Container>
      </Body>
    </Html>
  );
}
export default StatusChangedEmail;
