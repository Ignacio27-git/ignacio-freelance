import { Link } from "@/components/atoms/Link";
import { legalRoutes } from "@/config/legal";
import { footer } from "@/content/footer";

// Rendered by the root layout after <main>, so every page shares it. The
// body already reserves room for the mobile dock below it (globals.css).
export function Footer() {
  return (
    <footer className="mt-section wide:mt-section-wide border-t border-desk-line px-gutter wide:px-gutter-wide pt-7 pb-8 text-[0.9375rem] text-on-desk-muted">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-7 gap-y-3">
        <p>{footer.copyright}</p>
        <nav aria-label={footer.navLabel}>
          <ul className="flex flex-wrap gap-x-6">
            {footer.links.map((link) => (
              <li key={link.page}>
                <Link href={legalRoutes[link.page]}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
