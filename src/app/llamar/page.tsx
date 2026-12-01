import type { Metadata } from "next";
import { Link } from "@/components/atoms/Link";
import { ContactInterstitial } from "@/components/contact/ContactInterstitial";
import { contact } from "@/config/contact";
import { contactRedirect } from "@/content/contact-redirect";
import { buildTelHref } from "@/lib/contact-links";

// The folder name equals `contact.routes.call` (CR-1; a test enforces it).
export const metadata: Metadata = {
  title: contactRedirect.call.title,
  robots: { index: false, follow: true },
};

export default function CallRedirectPage() {
  const target = buildTelHref();
  return (
    <ContactInterstitial status={contactRedirect.call.status} target={target}>
      <Link href={target}>
        {contactRedirect.call.fallbackLead} {contact.phone.display}
      </Link>
    </ContactInterstitial>
  );
}
