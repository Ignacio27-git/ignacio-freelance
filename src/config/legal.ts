// Single source of the legal page routes (D-30). The footer links here now;
// the pages themselves arrive in step 3.1 and import the same constant.
export const legalRoutes = {
  notice: "/aviso-legal",
  privacy: "/politica-privacidad",
} as const satisfies Record<string, `/${string}`>;

export type LegalPage = keyof typeof legalRoutes;
