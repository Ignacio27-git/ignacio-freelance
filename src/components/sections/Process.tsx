import { Heading } from "@/components/atoms/Heading";
import { Text } from "@/components/atoms/Text";
import { howIWork } from "@/content/process";

// Ruled steps, not cards: a hairline (a 2px rule from 760px) opens each step.
export function Process() {
  return (
    <section
      aria-labelledby="process-title"
      className="px-gutter pt-section wide:px-gutter-wide wide:pt-section-wide"
    >
      <div className="mx-auto max-w-page">
        <Heading as="h2" variant="headline" id="process-title" className="reveal mb-5">
          {howIWork.title}
        </Heading>
        <ol className="mt-9 grid wide:grid-cols-3 wide:gap-10">
          {howIWork.steps.map((step, index) => (
            <li
              key={step.title}
              className="reveal grid grid-cols-[56px_1fr] gap-x-4 gap-y-1 border-t border-desk-line py-5.5 wide:grid-cols-1 wide:border-t-2 wide:border-on-desk"
            >
              <span
                aria-hidden="true"
                className="row-span-2 text-display tabular-nums text-on-desk-muted wide:row-span-1 wide:mb-2"
              >
                {index + 1}
              </span>
              <Heading as="h3" variant="title-step">
                {step.title}
              </Heading>
              <Text className="max-w-[46ch] text-on-desk-muted">
                {step.description}
              </Text>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
