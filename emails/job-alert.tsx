import {
  Body, Button, Container, Head, Heading, Html, Preview, Text, Section, Hr, Link,
} from "@react-email/components";
import * as React from "react";

interface Props {
  jobTitle: string;
  jobSlug: string;
  unsubscribeToken: string;
}

export function JobAlertEmail({ jobTitle, jobSlug, unsubscribeToken }: Props) {
  const baseUrl = process.env.NEXTAUTH_URL ?? "https://recr8t.com";
  const jobUrl = `${baseUrl}/jobs/${jobSlug}`;
  const unsubUrl = `${baseUrl}/api/alerts/unsubscribe?token=${unsubscribeToken}`;
  return (
    <Html><Head />
      <Preview>Nouvelle offre correspondant à votre alerte : {jobTitle}</Preview>
      <Body style={{ backgroundColor: "#f8fafc", fontFamily: "Inter, sans-serif" }}>
        <Container style={{ maxWidth: 520, margin: "40px auto", backgroundColor: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: "40px 32px" }}>
          <Heading style={{ fontSize: 20, color: "#0f172a", marginBottom: 8 }}>Nouvelle offre pour vous</Heading>
          <Text style={{ color: "#64748b", fontSize: 14, lineHeight: "22px" }}>
            Une offre correspondant à vos critères vient d'être publiée :
          </Text>
          <Text style={{ color: "#0f172a", fontSize: 16, fontWeight: 600, margin: "12px 0" }}>{jobTitle}</Text>
          <Section style={{ marginTop: 20 }}>
            <Button href={jobUrl} style={{ backgroundColor: "#6366f1", color: "#fff", borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
              Voir l'offre
            </Button>
          </Section>
          <Hr style={{ borderColor: "#e2e8f0", margin: "32px 0 16px" }} />
          <Text style={{ color: "#94a3b8", fontSize: 12 }}>
            Vous recevez cet email car vous avez activé une alerte emploi sur Recr8t.{" "}
            <Link href={unsubUrl} style={{ color: "#94a3b8" }}>Se désabonner</Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
export default JobAlertEmail;
