import {
  Html, Head, Body, Container, Section, Text, Button, Hr, Heading,
} from "@react-email/components";

interface CompanyVerifiedEmailProps {
  companyName: string;
  dashboardUrl: string;
}

export function CompanyVerifiedEmail({ companyName, dashboardUrl }: CompanyVerifiedEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#F8FAFC", fontFamily: "Inter, sans-serif" }}>
        <Container style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
          <Section style={{ backgroundColor: "#fff", borderRadius: 12, padding: 40, border: "1px solid #E2E8F0" }}>
            <Heading style={{ color: "#0F172A", fontSize: 22, marginBottom: 8 }}>
              Compte vérifié 🎉
            </Heading>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Félicitations <strong>{companyName}</strong> !
            </Text>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Votre compte recruteur a été <strong>validé</strong>. Vous pouvez maintenant publier des offres d'emploi et accéder à notre CVthèque.
            </Text>
            <Button
              href={dashboardUrl}
              style={{ backgroundColor: "#6366F1", color: "#fff", padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: 600 }}
            >
              Accéder à mon espace →
            </Button>
            <Hr style={{ borderColor: "#E2E8F0", margin: "24px 0" }} />
            <Text style={{ color: "#94A3B8", fontSize: 13 }}>
              Prochaine étape : créez votre première offre d'emploi pour attirer des candidats qualifiés.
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

export default CompanyVerifiedEmail;
