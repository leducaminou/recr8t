import {
  Html, Head, Body, Container, Section, Text, Button, Hr, Heading,
} from "@react-email/components";

interface KycRejectedEmailProps {
  firstName: string;
  reason: string;
}

export function KycRejectedEmail({ firstName, reason }: KycRejectedEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#F8FAFC", fontFamily: "Inter, sans-serif" }}>
        <Container style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
          <Section style={{ backgroundColor: "#fff", borderRadius: 12, padding: 40, border: "1px solid #E2E8F0" }}>
            <Heading style={{ color: "#0F172A", fontSize: 22, marginBottom: 8 }}>
              Vérification refusée
            </Heading>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Bonjour <strong>{firstName}</strong>,
            </Text>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Votre demande de vérification d'identité n'a pas pu être validée pour la raison suivante :
            </Text>
            <Section style={{ backgroundColor: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: 8, padding: "12px 16px", margin: "16px 0" }}>
              <Text style={{ color: "#991B1B", fontSize: 14, margin: 0 }}>
                {reason}
              </Text>
            </Section>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Vous pouvez soumettre de nouveaux documents depuis votre espace candidat.
            </Text>
            <Button
              href={`${process.env.NEXTAUTH_URL}/fr/candidate/kyc`}
              style={{ backgroundColor: "#6366F1", color: "#fff", padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: 600 }}
            >
              Soumettre de nouveaux documents →
            </Button>
            <Hr style={{ borderColor: "#E2E8F0", margin: "24px 0" }} />
            <Text style={{ color: "#94A3B8", fontSize: 13 }}>
              Si vous pensez qu'il s'agit d'une erreur, contactez notre support.
            </Text>
          </Section>
          <Text style={{ color: "#94A3B8", fontSize: 12, textAlign: "center", marginTop: 16 }}>
            © 2026 Recr8t — recr8t.com
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default KycRejectedEmail;
