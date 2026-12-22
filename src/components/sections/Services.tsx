import { Heading } from "@/components/atoms/Heading";
import { Icon, type IconName } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";
import { services, type ServiceId } from "@/content/services";

const SERVICE_ICON: Record<ServiceId, IconName> = {
  web: "browser",
  automation: "loop",
};

// Two ruled blocks, not cards: a 2px rule opens each one.
export function Services() {
  return (
    <section
      aria-labelledby="services-title"
      className="px-gutter pt-section wide:px-gutter-wide wide:pt-section-wide"
    >
      <div className="mx-auto max-w-page">
        <Heading as="h2" variant="headline" id="services-title" className="reveal mb-5">
          {services.title}
        </Heading>
        <div className="mt-9 grid gap-12 wide:grid-cols-2 wide:gap-16">
          {services.items.map((item) => (
            <div key={item.id} className="reveal">
              <div className="flex items-center gap-3 border-t-2 border-on-desk pt-4.5">
                <Icon
                  name={SERVICE_ICON[item.id]}
                  className="shrink-0 text-on-desk-muted"
                />
                <Heading as="h3" variant="title-step">
                  {item.title}
                </Heading>
              </div>
              <Text className="mt-2.5 max-w-[40ch] text-on-desk-muted">
                {item.description}
              </Text>
              <ul className="mt-4.5">
                {item.examples.map((example) => (
                  <li
                    key={example.label}
                    className="border-b border-desk-line py-2.5 text-on-desk-muted"
                  >
                    <strong className="font-bold text-on-desk">
                      {example.label}:
                    </strong>{" "}
                    {example.text}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
