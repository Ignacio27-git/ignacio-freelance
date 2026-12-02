import { Heading } from "@/components/atoms/Heading";
import { Link } from "@/components/atoms/Link";
import { Text } from "@/components/atoms/Text";
import { newTabHint } from "@/content/a11y";
import type { Block, Inline, LegalDocument } from "@/content/legal/types";
import { ownerField } from "@/lib/legal-owner";
import { withSafeRel } from "@/lib/safe-rel";

const LINK_CLASS = "underline hover:no-underline";

function InlineContent({ nodes }: { nodes: readonly Inline[] }) {
  return nodes.map((node, i) => {
    if (typeof node === "string") return node;
    if ("owner" in node) {
      const value = ownerField(node.owner);
      return node.owner === "email" ? (
        <a key={i} href={`mailto:${value}`} className={LINK_CLASS}>
          {value}
        </a>
      ) : (
        value
      );
    }
    return (
      <a
        key={i}
        href={node.link.href}
        target="_blank"
        rel={withSafeRel("_blank", undefined)}
        className={LINK_CLASS}
      >
        {node.link.label}
        <span className="sr-only">{newTabHint}</span>
      </a>
    );
  });
}

function BlockContent({ block }: { block: Block }) {
  switch (block.kind) {
    case "p":
      return (
        <Text className="mt-3 text-on-desk-muted">
          <InlineContent nodes={block.text} />
        </Text>
      );
    case "list":
      return (
        <ul className="mt-3 list-disc space-y-2 pl-6 text-body text-on-desk-muted">
          {block.items.map((item, i) => (
            <li key={i}>
              <InlineContent nodes={item} />
            </li>
          ))}
        </ul>
      );
    case "facts":
      return (
        <dl className="mt-3 border-t border-desk-line text-body">
          {block.items.map((item) => (
            <div
              key={item.term}
              className="grid gap-1 border-b border-desk-line py-3 wide:grid-cols-[14rem_1fr] wide:gap-6"
            >
              <dt className="font-bold">{item.term}</dt>
              <dd className="break-words text-on-desk-muted">
                <InlineContent nodes={item.value} />
              </dd>
            </div>
          ))}
        </dl>
      );
  }
}

// Rendered at build time: the manual ISO date becomes long Spanish text (UTC,
// so the build machine's time zone never shifts the day).
function formatDate(iso: string) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function LegalPage({ doc }: { doc: LegalDocument }) {
  return (
    <main className="px-gutter pt-10 wide:px-gutter-wide wide:pt-16">
      <div className="mx-auto max-w-[68ch]">
        <Link href="/" className="mb-6">
          Volver al inicio
        </Link>
        <Heading as="h1" variant="headline">
          {doc.title}
        </Heading>
        <Text className="mt-3 text-on-desk-muted">
          Última actualización:{" "}
          <time dateTime={doc.lastUpdated}>{formatDate(doc.lastUpdated)}</time>
        </Text>
        {doc.intro ? (
          <Text className="mt-5 text-on-desk-muted">
            <InlineContent nodes={doc.intro} />
          </Text>
        ) : null}
        {doc.sections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={`legal-${section.id}`}
            className="mt-10"
          >
            <Heading as="h2" variant="title" id={`legal-${section.id}`}>
              {section.title}
            </Heading>
            {section.blocks.map((block, i) => (
              <BlockContent key={i} block={block} />
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
