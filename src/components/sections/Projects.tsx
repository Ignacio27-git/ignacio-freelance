import Image from "next/image";
import { Heading } from "@/components/atoms/Heading";
import { Text } from "@/components/atoms/Text";
import { projects, type ProjectId } from "@/content/projects";

const PROJECT_IMAGE: Record<
  ProjectId,
  { src: string; width: number; height: number }
> = {
  buscahogar: { src: "/projects/buscahogar.webp", width: 1200, height: 900 },
  ignacioymaria: {
    src: "/projects/ignacioymaria.webp",
    width: 1200,
    height: 900,
  },
};

// Image beside the text from 760px, alternating sides; stacked (image first) below.
export function Projects() {
  return (
    <section
      aria-labelledby="projects-title"
      className="px-gutter pt-section wide:px-gutter-wide wide:pt-section-wide"
    >
      <div className="mx-auto max-w-page">
        <Heading as="h2" variant="headline" id="projects-title" className="reveal mb-5">
          {projects.title}
        </Heading>
        <Text variant="lead" className="reveal max-w-[46ch] text-on-desk-muted">
          {projects.intro}
        </Text>
        <ul className="mt-9 grid gap-14">
          {projects.items.map((item, index) => {
            const image = PROJECT_IMAGE[item.id];
            const flipped = index % 2 === 1;
            return (
              <li key={item.id}>
                <article
                  className={`reveal grid gap-4.5 wide:items-center wide:gap-12 ${
                    flipped
                      ? "wide:grid-cols-[1fr_1.1fr]"
                      : "wide:grid-cols-[1.1fr_1fr]"
                  }`}
                >
                  <Image
                    src={image.src}
                    width={image.width}
                    height={image.height}
                    alt={item.alt}
                    unoptimized
                    loading="lazy"
                    decoding="async"
                    className={`aspect-4/3 h-auto w-full rounded-card bg-desk-deep object-cover${
                      flipped ? " wide:order-2" : ""
                    }`}
                  />
                  <div>
                    <Heading as="h3" variant="title">
                      {item.name}
                    </Heading>
                    <p className="mt-2.5 text-lead">{item.problem}</p>
                    <Text className="mt-2.5 max-w-[44ch] text-on-desk-muted">
                      {item.solution}
                    </Text>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
