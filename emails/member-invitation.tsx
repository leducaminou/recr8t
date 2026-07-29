import {
  Html, Head, Body, Container, Section, Text, Button, Hr, Heading,
} from "@react-email/components";

interface MemberInvitationEmailProps {
  companyName: string;
  invitedBy: string;
  role: string;
  acceptUrl: string;
  expiresInHours?: number;
}

export function MemberInvitationEmail({
  companyName,
  invitedBy,
  role,
  acceptUrl,
  expiresInHours = 48,
}: MemberInvitationEmailProps) {
  const roleLabels: Record<string, string> = {
    ADMIN: "Administrateur",
    RECRUITER: "Recruteur",
    OWNER: "Propriétaire",
  };

  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#F8FAFC", fontFamily: "Inter, sans-serif" }}>
        <Container style={{ maxWidth: 560, margin: "40px auto", padding: "0 16px" }}>
          <Section style={{ backgroundColor: "#fff", borderRadius: 12, padding: 40, border: "1px solid #E2E8F0" }}>
            <Heading style={{ color: "#0F172A", fontSize: 22, marginBottom: 8 }}>
              Invitation à rejoindre {companyName}
            </Heading>
            <Text style={{ color: "#64748B", fontSize: 15 }}>
              <strong>{invitedBy}</strong> vous invite à rejoindre l'espace recruteur de <strong>{companyName}</strong> en tant que <strong>{roleLabels[role] ?? role}</strong>.
            </Text>
            <Button
              href={acceptUrl}
              style={{ backgroundColor: "#6366F1", color: "#fff", padding: "12px 24px", borderRadius: 8, fontSize: 14, fontWeight: 600 }}
            >
              Accepter l'invitation →
            </Button>
            <Hr style={{ borderColor: "#E2E8F0", margin: "24px 0" }} />
            <Text style={{ color: "#94A3B8", fontSize: 13 }}>
              Ce lien expire dans {expiresInHours}h. Si vous n'êtes pas à l'origine de cette invitation, ignorez cet email.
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

export default MemberInvitationEmail;
