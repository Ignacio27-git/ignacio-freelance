import { serializeJsonLd } from "@/lib/json-ld";

type JsonLdProps = { data: unknown };

// A native script, as the Next JSON-LD guide recommends. The body comes from
// `serializeJsonLd`, which escapes `<`, so the markup cannot be broken out of.
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
