import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LegalPage } from "@/components/legal/LegalPage";
import { contact } from "@/config/contact";
import { owner } from "@/config/owner";
import { newTabHint } from "@/content/a11y";
import type { LegalDocument } from "@/content/legal/types";

const doc = {
  title: "Documento de prueba",
  metaTitle: "Documento de prueba · Test",
  description: "Descripción de prueba del documento.",
  lastUpdated: "2026-12-01",
  intro: ["Texto de introducción."],
  sections: [
    {
      id: "uno",
      title: "Primera sección",
      blocks: [
        {
          kind: "facts",
          items: [
            { term: "Titular", value: [{ owner: "name" }] },
            { term: "NIF", value: [{ owner: "nif" }] },
            { term: "Domicilio", value: [{ owner: "address" }] },
            { term: "Correo", value: [{ owner: "email" }] },
            { term: "Teléfono", value: [{ owner: "phone" }] },
          ],
        },
      ],
    },
    {
      id: "dos",
      title: "Segunda sección",
      blocks: [
        {
          kind: "p",
          text: [
            "Consulta ",
            { link: { href: "https://example.com/x", label: "un enlace" } },
            ".",
          ],
        },
        { kind: "list", items: [["Elemento A"], ["Elemento B"]] },
      ],
    },
  ],
} as const satisfies LegalDocument;

const original = { name: owner.name, email: owner.email };
afterEach(() => {
  (owner as { name: string }).name = original.name;
});

describe("LegalPage", () => {
  it("renders one main with exactly one h1 titled by the document", () => {
    render(<LegalPage doc={doc} />);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0]).toHaveTextContent("Documento de prueba");
  });

  it("puts the Volver al inicio link to / before the h1", () => {
    render(<LegalPage doc={doc} />);
    const back = screen.getByRole("link", { name: "Volver al inicio" });
    expect(back).toHaveAttribute("href", "/");
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(
      back.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("LP-3.b renders an h2 per section labelling its section", () => {
    render(<LegalPage doc={doc} />);
    const h2 = screen.getAllByRole("heading", { level: 2 });
    expect(h2.map((h) => h.textContent)).toEqual([
      "Primera sección",
      "Segunda sección",
    ]);
    for (const section of ["Primera sección", "Segunda sección"]) {
      const region = screen.getByRole("region", { name: section });
      expect(region.tagName).toBe("SECTION");
      expect(region).toHaveAttribute("aria-labelledby");
    }
  });

  it("LP-3.e shows the last update in a time element", () => {
    const { container } = render(<LegalPage doc={doc} />);
    const time = container.querySelector("time");
    expect(time).toHaveAttribute("datetime", "2026-12-01");
    expect(time).toHaveTextContent("1 de diciembre de 2026");
    expect(container.textContent).toContain("Última actualización");
  });

  it("OI-2.a resolves owner tokens, phone from contact, and shows the data", () => {
    render(<LegalPage doc={doc} />);
    const first = screen.getByRole("region", { name: "Primera sección" });
    expect(first).toHaveTextContent(owner.name);
    expect(first).toHaveTextContent(owner.nif);
    expect(first).toHaveTextContent(owner.address.street);
    expect(first).toHaveTextContent(contact.phone.display);
    expect(first).toHaveTextContent(owner.nif);
  });

  it("renders the email as a mailto link", () => {
    render(<LegalPage doc={doc} />);
    const link = screen.getByRole("link", { name: owner.email });
    expect(link).toHaveAttribute("href", `mailto:${owner.email}`);
  });

  it("opens external links in a new tab with a safe rel", () => {
    render(<LegalPage doc={doc} />);
    const link = screen.getByRole("link", { name: /^un enlace/ });
    expect(link).toHaveAttribute("href", "https://example.com/x");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toMatch(/noopener/);
    expect(link.getAttribute("rel")).toMatch(/noreferrer/);
  });

  it("LS-B2 external links expose the new-tab hint after the label", () => {
    render(<LegalPage doc={doc} />);
    const link = screen.getByRole("link", { name: /^un enlace/ });
    expect(link).toHaveAccessibleName(`un enlace${newTabHint}`);
    expect(link.lastElementChild).toHaveClass("sr-only");
  });

  it("LP-4.c renders sections in array order and lists as ul", () => {
    render(<LegalPage doc={doc} />);
    const [a, b] = screen.getAllByRole("region") as [HTMLElement, HTMLElement];
    expect(
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(within(b).getAllByRole("listitem")).toHaveLength(2);
  });

  it("OI-2.a changing the owner value changes the output", () => {
    (owner as { name: string }).name = "Nombre de prueba";
    render(<LegalPage doc={doc} />);
    expect(screen.getByText(/Nombre de prueba/)).toBeInTheDocument();
  });

  it("renders no WhatsApp dock on legal pages", () => {
    const { container } = render(<LegalPage doc={doc} />);
    expect(container.querySelector('[data-testid="whatsapp-dock"]')).toBeNull();
  });
});
