import type { Metadata } from "next";
import { Link } from "@/components/atoms/Link";
import { ContactInterstitial } from "@/components/contact/ContactInterstitial";
import { contactRedirect } from "@/content/contact-redirect";
import { buildWhatsAppUrl } from "@/lib/contact-links";

// The folder name equals `contact.routes.whatsapp` (CR-1; a test enforces it).
export const metadata: Metadata = {
  title: contactRedirect.whatsapp.title,
  robots: { index: false, follow: true },
};

export default function WhatsAppRedirectPage() {
  const target = buildWhatsAppUrl();
  return (
    <ContactInterstitial status={contactRedirect.whatsapp.status} target={target}>
      <Link href={target}>{contactRedirect.whatsapp.fallbackLabel}</Link>
    </ContactInterstitial>
  );
}
