import { Heading } from "@/components/atoms/Heading";
import { Text } from "@/components/atoms/Text";
import { problem } from "@/content/problem";

// Ruled list, not cards: hairlines and a short dash mark each task.
export function Problem() {
  return (
    <section
      aria-labelledby="problem-title"
      className="px-gutter pt-section wide:px-gutter-wide wide:pt-section-wide"
    >
      <div className="mx-auto max-w-page">
        <Heading as="h2" variant="headline" id="problem-title" className="reveal mb-5">
          {problem.title}
        </Heading>
        <Text variant="lead" className="reveal max-w-[46ch] text-on-desk-muted">
          {problem.lead}
        </Text>
        <ul className="mt-7 border-t border-desk-line wide:grid wide:grid-cols-2 wide:gap-x-12">
          {problem.tasks.map((task) => (
            <li
              key={task}
              className="reveal flex items-baseline gap-3.5 border-b border-desk-line py-4 text-lead before:h-0.5 before:w-3.5 before:flex-none before:-translate-y-1.25 before:bg-on-desk-muted before:content-['']"
            >
              {task}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
