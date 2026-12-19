import type { Metadata } from "next";

export const SITE_NAME = "Compex Solution";
export const PRODUCT_SITEMAP_PATH = "/sitemap-products.xml";

// Canonical host for absolute metadata URLs. Set NEXT_PUBLIC_SITE_URL to the production
// domain (e.g. the custom domain) so canonical and Open Graph URLs point at it; the fallback
// is the current live deployment.
// Use the production custom domain even when Vercel's environment variable is
// missing during a preview/build. This prevents canonical and sitemap URLs from
// accidentally pointing crawlers at an internal deployment hostname.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.compexsolution.com").replace(/\/$/, "");

// Indexable public routes in the primary sitemap. Product detail URLs are
// emitted separately by sitemap-products.xml so a catalogue refresh can update
// them without changing this stable route list.
export const PUBLIC_PATHS = [
  "/", "/products", "/categories", "/manufacturers", "/request-quote", "/contact", "/tools", "/tools/bom",
  "/tools/rfq", "/tools/calculators", "/resources", "/industries", "/sourcing", "/services",
  "/terms-and-conditions", "/privacy-policy", "/cookie-notice",
  "/about", "/case-studies", "/industries/robotics",
];

// Routes crawlers must stay out of (robots.txt). The same routes are also noindex, through page
// metadata or an X-Robots-Tag header, so a direct link cannot get them indexed either.
export const PRIVATE_PATHS = [
  "/admin", "/portal", "/login", "/register", "/verify-email", "/setup-account", "/tools/search-multiple", "/api/",
];

const SHARE_IMAGE = "/compex-logo.jpeg";

interface PageMetadataInput {
  title: string;
  description: string;
  /** Route path, e.g. "/products". Resolved against metadataBase for the canonical URL. */
  path: string;
  /** Keep account/utility pages out of search results. */
  noindex?: boolean;
}

// One place that builds every public route's metadata, so titles, descriptions, canonicals
// and share cards stay consistent.
export function pageMetadata({ title, description, path, noindex = false }: PageMetadataInput): Metadata {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: path, siteName: SITE_NAME, type: "website", images: [SHARE_IMAGE] },
    twitter: { card: "summary", title: fullTitle, description, images: [SHARE_IMAGE] },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
