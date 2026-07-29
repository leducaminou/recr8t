import {
  Html, Head, Body, Container, Section, Text, Button, Hr, Heading,
} from "@react-email/components";

interface KycVerifiedEmailProps {
  firstName: string;
}

export function KycVerifiedEmail({ firstName }: KycVerifiedEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#F8FAFC", fontFamily: "Inter, sans-serif" }}>
        <Container style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
          <Section style={{ backgroundColor: "#fff", borderRadius: 12, padding: 40, border: "1px solid #E2E8F0" }}>
            <Heading style={{ color: "#0F172A", fontSize: 22, marginBottom: 8 }}>
              Identité vérifiée ✅
            </Heading>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Bonjour <strong>{firstName}</strong>,
            </Text>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Votre identité a été <strong>vérifiée avec succès</strong> sur Recr8t. Votre badge <strong>CV Vérifié</strong> est maintenant actif sur votre profil.
            </Text>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              Les recruteurs peuvent désormais voir que votre profil est authentifié, ce qui augmente vos chances d'être contacté.
            </Text>
            <Button
              href={`${process.env.NEXTAUTH_URL}/fr/candidate/profile`}
              style={{ backgroundColor: "#6366F1", color: "#fff", padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: 600 }}
            >
              Voir mon profil →
            </Button>
            <Hr style={{ borderColor: "#E2E8F0", margin: "24px 0" }} />
            <Text style={{ color: "#94A3B8", fontSize: 13 }}>
              Complétez votre profil à 100% pour décrocher le badge <strong>Profil Complet</strong>.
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

export default KycVerifiedEmail;
