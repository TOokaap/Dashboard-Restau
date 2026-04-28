import {
    Body,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Preview,
    Section,
    Text,
} from "@react-email/components";

interface AdminNotificationEmailProps {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    date: string;
    time: string;
    guests: number;
    message?: string;
    
}

export default function AdminNotificationEmail({
    firstName,
    lastName,
    email,
    phone,
    date,
    time,
    guests,
    message,
    
}: AdminNotificationEmailProps) {
    return (
        <Html>
            <Head />
            <Preview>
                Nouvelle réservation de {firstName} {lastName}
            </Preview>
            <Body style={main}>
                <Container style={container}>
                    {/* Header */}
                    <Section style={header}>
                        <Text style={brandName}>Nouvelle réservation</Text>
                    </Section>

                    {/* Content */}
                    <Section style={content}>
                        <Heading style={heading}>
                            {firstName} {lastName}
                        </Heading>
                        <Text style={paragraph}>
                            Une nouvelle demande de réservation vient
                            d&apos;être confirmée par email et attend votre
                            validation.
                        </Text>

                        {/* Détails */}
                        <Section style={recap}>
                            <Text style={recapTitle}>Détails</Text>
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
                            <Hr style={recapHr} />
                            <Text style={recapLine}>
                                <span style={recapLabel}>Email</span>
                                <span style={recapValue}>{email}</span>
                            </Text>
                            <Text style={recapLine}>
                                <span style={recapLabel}>Téléphone</span>
                                <span style={recapValue}>{phone}</span>
                            </Text>
                            {message && (
                                <Text style={recapLine}>
                                    <span style={recapLabel}>Message</span>
                                    <span style={recapValue}>{message}</span>
                                </Text>
                            )}
                        </Section>

                        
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
    backgroundColor: "#a76d5e",
    padding: "28px 40px",
    textAlign: "center" as const,
};

const brandName = {
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "600",
    letterSpacing: "1px",
    textTransform: "uppercase" as const,
    margin: "0",
};

const content = {
    backgroundColor: "#ffffff",
    padding: "40px",
};

const heading = {
    color: "#1a1a1a",
    fontSize: "22px",
    fontWeight: "700",
    margin: "0 0 12px",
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
    color: "#a76d5e",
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

const recapHr = {
    borderColor: "#e8e4df",
    margin: "12px 0",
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
