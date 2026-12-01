import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JsonLd } from "@/components/atoms/JsonLd";

describe("JsonLd", () => {
  it("SM-6.1 renders one ld+json script holding the serialized data", () => {
    const data = { "@context": "https://schema.org", "@type": "Person" };
    const { container } = render(<JsonLd data={data} />);
    const scripts = container.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(scripts).toHaveLength(1);
    expect(JSON.parse(scripts[0]!.textContent ?? "")).toEqual(data);
  });

  it("SM-6.2 escapes < inside the script body", () => {
    const { container } = render(<JsonLd data={{ name: "</script>" }} />);
    const script = container.querySelector("script")!;
    expect(script.textContent).not.toContain("<");
    expect(JSON.parse(script.textContent ?? "")).toEqual({ name: "</script>" });
  });
});
