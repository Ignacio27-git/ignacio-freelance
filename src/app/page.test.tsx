import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home, { metadata } from "@/app/page";
import { about } from "@/content/about";
import { newTabHint } from "@/content/a11y";
import { finalCta } from "@/content/final-cta";
import { problem } from "@/content/problem";
import { howIWork } from "@/content/process";
import { projects } from "@/content/projects";
import { services } from "@/content/services";

describe("Home page", () => {
  it("HS-2.a renders a single level-1 heading with the owner name", () => {
    render(<Home />);

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent("Ignacio Jiménez");
  });

  it("HP-2.a has the 14-heading outline, ending with the about and final CTA h2, in document order", () => {
    render(<Home />);

    const headings = screen.getAllByRole("heading");
    expect(
      headings.map((h) => [Number(h.tagName.slice(1)), h.textContent]),
    ).toEqual([
      [1, "Ignacio Jiménez"],
      [2, problem.title],
      [2, services.title],
      [3, services.items[0].title],
      [3, services.items[1].title],
      [2, howIWork.title],
      ...howIWork.steps.map((s) => [3, s.title]),
      [2, projects.title],
      ...projects.items.map((i) => [3, i.name]),
      [2, about.title],
      [2, finalCta.title],
    ]);
    expect(headings.map((h) => Number(h.tagName.slice(1)))).toEqual([
      1, 2, 2, 3, 3, 2, 3, 3, 3, 2, 3, 3, 2, 2,
    ]);
    for (const h of headings) expect(h.querySelector("svg")).toBeNull();
  });

  it("HP-1.a orders hero, problem, services, process, projects, about, final CTA and dock inside main", () => {
    render(<Home />);

    const main = screen.getByRole("main");
    expect([...main.children]).toEqual([
      screen.getByRole("region", { name: "Ignacio Jiménez" }),
      screen.getByRole("region", { name: problem.title }),
      screen.getByRole("region", { name: services.title }),
      screen.getByRole("region", { name: howIWork.title }),
      screen.getByRole("region", { name: projects.title }),
      screen.getByRole("region", { name: about.title }),
      screen.getByRole("region", { name: finalCta.title }),
      screen.getByTestId("whatsapp-dock"),
    ]);
    expect(main.children).toHaveLength(8);
    expect(main.querySelector("footer")).toBeNull();
  });

  it("HP-2.c names seven regions: the hero by its h1, the rest by their h2", () => {
    render(<Home />);
    expect(
      screen.getAllByRole("region").map((r) => r.getAttribute("aria-labelledby")),
    ).toEqual([
      "hero-name",
      "problem-title",
      "services-title",
      "process-title",
      "projects-title",
      "about-title",
      "final-cta-title",
    ]);
  });

  it("composes the hero and the dock, with the dock last in main", () => {
    render(<Home />);

    const main = screen.getByRole("main");
    expect(main.lastElementChild).toBe(screen.getByTestId("whatsapp-dock"));
    expect(
      screen.getAllByRole("link", { name: `Escríbeme por WhatsApp${newTabHint}` }),
    ).toHaveLength(3);
    const dock = within(screen.getByTestId("whatsapp-dock"));
    expect(
      dock
        .getAllByRole("link", { hidden: true })
        .map((a) => a.getAttribute("href")),
    ).toEqual(["/llamar", "/whatsapp"]);
    const calls = screen.getAllByRole("link", { name: "Llamar ahora" });
    expect(calls).toHaveLength(2);
    expect(dock.getByRole("link", { name: "Llamar ahora", hidden: true })).toBe(
      calls.at(-1),
    );
    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
  });

  it("LS-B1 has one main, one h1 and no banner or header inside main", () => {
    const { container } = render(<Home />);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(container.querySelector("main header")).toBeNull();
  });

  it("HS-5.a shows no price or currency text", () => {
    const { container } = render(<Home />);
    expect(container.textContent ?? "").not.toMatch(
      /€|\beuros?\b|\bprecios?\b|\btarifas?\b|\d\s?(€|eur\b|euros?\b|\$|usd\b)/i,
    );
    // Alts may say "precio" (they describe the screenshot) but never an amount.
    for (const img of container.querySelectorAll("img")) {
      expect(img.getAttribute("alt")).not.toMatch(
        /€|\beuros?\b|\d\s?(€|eur\b|euros?\b|\$|usd\b)/i,
      );
    }
  });

  it("HP-4.c shows one image per project plus the portrait", () => {
    render(<Home />);
    expect(screen.getAllByRole("img")).toHaveLength(projects.items.length + 1);
    expect(screen.getByRole("img", { name: about.portraitAlt })).toHaveAttribute(
      "src",
      "/about/ignacio.webp",
    );
  });

  it("HS-4.c links only to internal contact routes", () => {
    const { container } = render(<Home />);
    const hrefs = [...container.querySelectorAll("a")].map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs.sort()).toEqual([
      "/llamar",
      "/llamar",
      "/llamar",
      "/whatsapp",
      "/whatsapp",
      "/whatsapp",
    ]);
    // D-67: every WhatsApp link opens a new tab keeping the referrer; calls stay in-tab.
    for (const a of container.querySelectorAll('a[href="/whatsapp"]')) {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a.getAttribute("rel")).toContain("noopener");
      expect(a.getAttribute("rel")).not.toContain("noreferrer");
    }
    for (const a of container.querySelectorAll('a[href="/llamar"]')) {
      expect(a).not.toHaveAttribute("target");
    }
  });

  it("HP-3 adds no link, button, form, input or iframe in the new sections", () => {
    const { container } = render(<Home />);
    expect(
      container.querySelectorAll("button, form, input, iframe"),
    ).toHaveLength(0);
    for (const name of [
      problem.title,
      services.title,
      howIWork.title,
      projects.title,
      about.title,
    ]) {
      const region = screen.getByRole("region", { name });
      expect(region.querySelectorAll("a")).toHaveLength(0);
    }
    expect(container.querySelectorAll("a")).toHaveLength(6);
  });
});

describe("Home page JSON-LD", () => {
  it("SM-6.1/6.4 renders one Person ld+json script as a sibling of main", () => {
    const { container } = render(<Home />);
    const scripts = container.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(scripts).toHaveLength(1);
    expect(scripts[0]!.closest("main")).toBeNull();
    expect(JSON.parse(scripts[0]!.textContent ?? "")).toMatchObject({
      "@type": "Person",
      name: "Ignacio Jiménez",
    });
  });
});

describe("Home page metadata", () => {
  it("SM-2.1 declares the root canonical and nothing else", () => {
    expect(metadata.alternates).toEqual({ canonical: "/" });
    expect(metadata.robots).toBeUndefined();
    expect(metadata.openGraph).toBeUndefined();
    expect(metadata.twitter).toBeUndefined();
  });
});
