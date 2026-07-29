import {
  Html, Head, Body, Container, Section, Text, Button, Hr, Heading,
} from "@react-email/components";

interface CompanyDocsReceivedEmailProps {
  companyName: string;
  reviewUrl: string;
}

export function CompanyDocsReceivedEmail({ companyName, reviewUrl }: CompanyDocsReceivedEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#F8FAFC", fontFamily: "Inter, sans-serif" }}>
        <Container style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
          <Section style={{ backgroundColor: "#fff", borderRadius: 12, padding: 40, border: "1px solid #E2E8F0" }}>
            <Heading style={{ color: "#0F172A", fontSize: 22, marginBottom: 8 }}>
              Documents reçus ✓
            </Heading>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Bonjour <strong>{companyName}</strong>,
            </Text>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Nous avons bien reçu vos documents légaux. Notre équipe va les examiner dans les <strong>24h ouvrées</strong>.
            </Text>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Vous recevrez un email dès que votre compte sera validé.
            </Text>
            <Hr style={{ borderColor: "#E2E8F0", margin: "24px 0" }} />
            <Text style={{ color: "#94A3B8", fontSize: 13 }}>
              Vous pouvez suivre l'état de votre demande sur votre espace recruteur.
            </Text>
            <Button
              href={reviewUrl}
              style={{ backgroundColor: "#6366F1", color: "#fff", padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: 600 }}
            >
              Voir mon espace →
            </Button>
          </Section>
          <Text style={{ color: "#94A3B8", fontSize: 12, textAlign: "center", marginTop: 16 }}>
            © {new Date().getFullYear()} Recr8t — recr8t.com
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default CompanyDocsReceivedEmail;
