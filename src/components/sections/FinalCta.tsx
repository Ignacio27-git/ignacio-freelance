import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Link } from "@/components/atoms/Link";
import { Monogram } from "@/components/atoms/Monogram";
import { Text } from "@/components/atoms/Text";
import { contact } from "@/config/contact";
import { finalCta } from "@/content/final-cta";
import { hero } from "@/content/hero";

const { routes } = contact;

// The hero card in reverse: identity first, then the invitation to write.
export function FinalCta() {
  return (
    <section
      aria-labelledby="final-cta-title"
      className="overflow-x-clip px-gutter pt-section wide:px-gutter-wide wide:pt-section-wide"
    >
      <div
        data-surface="card"
        className="turn-card mx-auto max-w-card rounded-card bg-card px-6 pt-7 pb-6 text-ink shadow-desk wide:px-11 wide:pt-11 wide:pb-9"
      >
        <div className="flex items-center gap-3.5">
          <Monogram />
          <p className="text-[1.0625rem] leading-[1.2] font-bold">
            {hero.name}
            <span className="block text-[0.9375rem] font-medium text-ink-muted">
              {finalCta.trade}
            </span>
          </p>
        </div>
        <hr className="mt-5 mb-5.5 border-card-line" />
        <Heading as="h2" variant="headline" id="final-cta-title" className="mb-2.5">
          {finalCta.title}
        </Heading>
        <Text variant="lead" className="mb-6 max-w-[34ch] text-ink-muted">
          {finalCta.text}
        </Text>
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
        <p className="mt-3.5 text-center">
          <Link href={routes.call} className="font-bold">
            {finalCta.callLink}
          </Link>
        </p>
      </div>
    </section>
  );
}
