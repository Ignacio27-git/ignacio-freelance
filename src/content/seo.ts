import { hero } from "@/content/hero";

// Search and share copy (Spanish). Metadata and JSON-LD read these strings,
// never retype them; the description is the hero value on purpose (SM-1.3).
export const seo = {
  title: "Ignacio Jiménez · Webs y automatizaciones para negocios",
  description: hero.value,
  siteName: hero.name,
  locale: "es_ES",
  // Must equal src/app/opengraph-image.alt.txt (a contract test enforces it).
  ogImageAlt: "Tarjeta de Ignacio Jiménez: webs y automatizaciones",
  jobTitle: "Desarrollador de webs y automatizaciones",
} as const;
