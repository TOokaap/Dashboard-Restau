import {
    Body,
    Button,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Preview,
    Section,
    Text,
} from "@react-email/components";

interface VerificationEmailProps {
    firstName: string;
    date: string;
    time: string;
    guests: number;
    verificationUrl: string;
}

export default function VerificationEmail({
    firstName,
    date,
    time,
    guests,
    verificationUrl,
}: VerificationEmailProps) {
    return (
        <Html>
            <Head />
            <Preview>Confirmez votre réservation</Preview>
            <Body style={main}>
                <Container style={container}>
                    {/* Header */}
                    <Section style={header}>
                        <Text style={brandName}>FreshCoffee</Text>
                    </Section>

                    {/* Content */}
                    <Section style={content}>
                        <Heading style={heading}>Bonjour {firstName},</Heading>
                        <Text style={paragraph}>
                            Nous avons bien reçu votre demande de réservation.
                            Pour la valider, veuillez confirmer votre adresse
                            email en cliquant sur le bouton ci-dessous.
                        </Text>

                        {/* Récapitulatif */}
                        <Section style={recap}>
                            <Text style={recapTitle}>Votre demande</Text>
                            <Text style={recapLine}>
                                <span style={recapLabel}>Date</span>
                                <span style={recapValue}>{date}</span>
                            </Text>
                            <Text style={recapLine}>
                                <span style={recapLabel}>Heure</span>
                                <span style={recapValue}>{time}</span>
                            </Text>
                            <Text style={recapLine}>
                                <span style={recapLabel}>Personnes</span>
                                <span style={recapValue}>{guests}</span>
                            </Text>
                        </Section>

                        <Button style={button} href={verificationUrl}>
                            Confirmer mon email
                        </Button>

                        <Text style={expiry}>
                            Ce lien est valable 24 heures.
                        </Text>

                        <Hr style={hr} />

                        <Text style={footer}>
                            Si vous n&apos;êtes pas à l&apos;origine de cette
                            demande, ignorez simplement cet email.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
}

const main = {
    backgroundColor: "#f5f5f0",
    fontFamily: "system-ui, sans-serif",
};

const container = {
    margin: "40px auto",
    maxWidth: "520px",
    borderRadius: "10px",
    overflow: "hidden",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
};

const header = {
    backgroundColor: "#98a086",
    padding: "28px 40px",
    textAlign: "center" as const,
};

const brandName = {
    color: "#ffffff",
    fontSize: "22px",
    fontWeight: "700",
    letterSpacing: "1px",
    margin: "0",
};

const content = {
    backgroundColor: "#ffffff",
    padding: "40px",
};

const heading = {
    color: "#1a1a1a",
    fontSize: "20px",
    fontWeight: "600",
    margin: "0 0 16px",
};

const paragraph = {
    color: "#555",
    fontSize: "15px",
    lineHeight: "1.6",
    margin: "0 0 24px",
};

const recap = {
    backgroundColor: "#faf9f7",
    border: "1px solid #e8e4df",
    borderRadius: "8px",
    padding: "20px 24px",
    marginBottom: "28px",
};

const recapTitle = {
    color: "#98a086",
    fontSize: "11px",
    fontWeight: "600",
    letterSpacing: "1px",
    textTransform: "uppercase" as const,
    margin: "0 0 12px",
};

const recapLine = {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "14px",
    margin: "6px 0",
    color: "#333",
};

const recapLabel = {
    color: "#888",
};

const recapValue = {
    fontWeight: "500",
};

const button = {
    backgroundColor: "#98a086",
    color: "#ffffff",
    borderRadius: "8px",
    padding: "14px 32px",
    fontSize: "15px",
    fontWeight: "600",
    textDecoration: "none",
    display: "block",
    textAlign: "center" as const,
    marginBottom: "20px",
};

const expiry = {
    color: "#999",
    fontSize: "13px",
    textAlign: "center" as const,
    margin: "0 0 24px",
};

const hr = {
    borderColor: "#eee",
    margin: "0 0 20px",
};

const footer = {
    color: "#aaa",
    fontSize: "12px",
    textAlign: "center" as const,
    margin: "0",
};
