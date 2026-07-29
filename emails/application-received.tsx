import {
  Body, Button, Container, Head, Heading, Html, Preview, Section, Text,
} from "@react-email/components";
import * as React from "react";

interface Props {
  candidateName: string;
  jobTitle: string;
  applicationId: string;
}

export function ApplicationReceivedEmail({ candidateName, jobTitle, applicationId }: Props) {
  const url = `${process.env.NEXTAUTH_URL ?? "https://recr8t.com"}/company/jobs`;
  return (
    <Html><Head />
      <Preview>Nouvelle candidature de {candidateName}</Preview>
      <Body style={{ backgroundColor: "#f8fafc", fontFamily: "Inter, sans-serif" }}>
        <Container style={{ maxWidth: 520, margin: "40px auto", backgroundColor: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: "40px 32px" }}>
          <Heading style={{ fontSize: 20, color: "#0f172a", marginBottom: 8 }}>Nouvelle candidature reçue</Heading>
          <Text style={{ color: "#64748b", fontSize: 14, lineHeight: "22px" }}>
            <strong style={{ color: "#0f172a" }}>{candidateName}</strong> a postulé à votre offre <strong style={{ color: "#0f172a" }}>"{jobTitle}"</strong>.
          </Text>
          <Section style={{ marginTop: 24 }}>
            <Button href={url} style={{ backgroundColor: "#6366f1", color: "#fff", borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
              Voir la candidature
            </Button>
          </Section>
          <Text style={{ color: "#94a3b8", fontSize: 12, marginTop: 32 }}>Recr8t · recr8t.com</Text>
        </Container>
      </Body>
    </Html>
  );
}
export default ApplicationReceivedEmail;
