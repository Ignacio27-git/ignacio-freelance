import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Monogram } from "@/components/atoms/Monogram";
import { Text } from "@/components/atoms/Text";
import { contact } from "@/config/contact";
import { hero } from "@/content/hero";

const { phone, routes } = contact;

// The reference "business card": the note sits above it, on the desk.
export function Hero() {
  return (
    <section
      aria-labelledby="hero-name"
      className="px-gutter pt-7 wide:px-gutter-wide wide:pt-18"
    >
      <div className="mx-auto max-w-card">
        <p className="enter-note mb-4.5 text-on-desk-muted">{hero.note}</p>
        <article
          data-surface="card"
          aria-labelledby="hero-name"
          className="enter-card rounded-card bg-card px-6 pt-7 pb-4.5 text-ink shadow-desk wide:px-11 wide:pt-11 wide:pb-6.5"
        >
          <Monogram className="mb-5" />
          <Heading as="h1" variant="display" id="hero-name">
            {hero.name}
          </Heading>
          <Text variant="lead" className="mt-3 text-ink-muted">
            {hero.value}
          </Text>
          <hr className="my-5 border-card-line" />
          <Button
            href={routes.whatsapp}
            data-dock-handoff
            target="_blank"
            allowReferrer
            className="w-full"
          >
            <Icon name="chat" />
            {hero.whatsappCta}
          </Button>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <div className="flex flex-col">
              <Text variant="label" className="text-ink-muted">
                {hero.phoneLabel}
              </Text>
              <span className="font-bold whitespace-nowrap">{phone.display}</span>
            </div>
            <Button
              variant="secondary"
              href={routes.call}
              className="whitespace-nowrap"
            >
              <Icon name="phone" />
              {hero.callLink}
            </Button>
          </div>
        </article>
      </div>
    </section>
  );
}
