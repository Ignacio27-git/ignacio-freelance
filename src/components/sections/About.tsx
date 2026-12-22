import Image from "next/image";
import { Heading } from "@/components/atoms/Heading";
import { Text } from "@/components/atoms/Text";
import { about } from "@/content/about";

const PORTRAIT = { src: "/about/ignacio.webp", width: 800, height: 1000 };

// Portrait beside the text from 760px; stacked (portrait first) below.
// No card: the facts are a ruled list, like the services examples (D-79).
export function About() {
  const [intro, closing] = about.paragraphs;
  return (
    <section
      aria-labelledby="about-title"
      className="px-gutter pt-section wide:px-gutter-wide wide:pt-section-wide"
    >
      <div className="mx-auto grid max-w-page gap-7 wide:grid-cols-[340px_1fr] wide:items-start wide:gap-14">
        <Image
          src={PORTRAIT.src}
          width={PORTRAIT.width}
          height={PORTRAIT.height}
          alt={about.portraitAlt}
          unoptimized
          loading="lazy"
          decoding="async"
          className="reveal aspect-4/5 h-auto w-full max-w-65 rounded-card bg-desk-deep object-cover shadow-desk"
        />
        <div>
          <Heading as="h2" variant="headline" id="about-title" className="reveal mb-5">
            {about.title}
          </Heading>
          <Text variant="lead" className="reveal max-w-[52ch] text-on-desk-muted">
            {intro}
          </Text>
          <Text variant="lead" className="reveal mt-3.5 max-w-[52ch] text-on-desk-muted">
            {closing}
          </Text>
          <ul className="mt-5.5 border-t border-desk-line">
            {about.facts.map((fact) => (
              <li
                key={fact}
                className="reveal border-b border-desk-line py-3 text-on-desk-muted"
              >
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
