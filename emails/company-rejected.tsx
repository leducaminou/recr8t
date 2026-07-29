import {
  Html, Head, Body, Container, Section, Text, Button, Hr, Heading,
} from "@react-email/components";

interface CompanyRejectedEmailProps {
  companyName: string;
  reason: string;
  supportUrl: string;
}

export function CompanyRejectedEmail({ companyName, reason, supportUrl }: CompanyRejectedEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#F8FAFC", fontFamily: "Inter, sans-serif" }}>
        <Container style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
          <Section style={{ backgroundColor: "#fff", borderRadius: 12, padding: 40, border: "1px solid #E2E8F0" }}>
            <Heading style={{ color: "#0F172A", fontSize: 22, marginBottom: 8 }}>
              Demande de vérification refusée
            </Heading>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Bonjour <strong>{companyName}</strong>,
            </Text>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Suite à l'examen de vos documents, nous ne pouvons pas valider votre compte pour la raison suivante :
            </Text>
            <Section style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 8, padding: "12px 16px", margin: "16px 0" }}>
              <Text style={{ color: "#991B1B", fontSize: 14, margin: 0 }}>{reason}</Text>
            </Section>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Vous pouvez soumettre de nouveaux documents depuis votre espace ou contacter notre support.
            </Text>
            <Button
              href={supportUrl}
              style={{ backgroundColor: "#6366F1", color: "#fff", padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: 600 }}
            >
              Contacter le support →
            </Button>
            <Hr style={{ borderColor: "#E2E8F0", margin: "24px 0" }} />
            <Text style={{ color: "#94A3B8", fontSize: 13 }}>
              Notre équipe est disponible pour vous accompagner dans ce processus.
            </Text>
          </Section>
          <Text style={{ color: "#94A3B8", fontSize: 12, textAlign: "center", marginTop: 16 }}>
            © {new Date().getFullYear()} Recr8t — recr8t.com
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default CompanyRejectedEmail;
