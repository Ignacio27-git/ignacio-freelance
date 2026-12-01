import type { ReactNode } from "react";
import { ContactRedirect } from "@/components/contact/ContactRedirect";
import { Text } from "@/components/atoms/Text";

// Shared body of the contact redirect pages. The status, the fallback link
// and the no-JS refresh are static HTML; the client part only schedules the
// delayed `location.replace`. The `<noscript>` is rendered here (not through
// the Metadata API, which has no `http-equiv`).
export function ContactInterstitial({
  status,
  target,
  children,
}: {
  status: string;
  target: string;
  children: ReactNode;
}) {
  return (
    <main className="px-gutter pt-10 wide:px-gutter-wide wide:pt-16">
      <div className="mx-auto max-w-[68ch]">
        <noscript>
          <meta httpEquiv="refresh" content={`0; url=${target}`} />
        </noscript>
        <Text role="status" variant="lead">
          {status}
        </Text>
        <Text className="mt-4 text-on-desk-muted">{children}</Text>
        <ContactRedirect target={target} />
      </div>
    </main>
  );
}
