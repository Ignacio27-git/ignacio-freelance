import { site } from "@/config/site";
import { hero } from "@/content/hero";
import { seo } from "@/content/seo";

export type PersonJsonLd = {
  "@context": "https://schema.org";
  "@type": "Person";
  name: string;
  url: string;
  jobTitle: string;
  description: string;
  image: string;
};

// Home-page Person (SM-6.1). Deliberately no phone, email or address (SM-6.3):
// contact goes through WhatsApp and the legal pages, not structured data.
export function buildPersonJsonLd(): PersonJsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: hero.name,
    url: site.url,
    jobTitle: seo.jobTitle,
    description: seo.description,
    image: `${site.url}/about/ignacio.webp`,
  };
}

// Escapes every `<` so no string in the payload can close the script tag.
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
