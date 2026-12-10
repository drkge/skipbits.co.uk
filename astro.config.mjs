// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import icon from "astro-icon";
import { readFileSync, readdirSync } from "node:fs";

import { SITE_URL } from "./src/consts";
import { lastChanged } from "./src/lib/git-dates.mjs";

/**
 * Pages that deserve more weight than the default in the sitemap.
 * @type {[RegExp, number, string][]}
 */
const PRIORITIES = [
  [/^\/$/, 1.0, "weekly"],
  [/^\/collections\/$/, 0.9, "weekly"],
  [/^\/collections\/.+/, 0.8, "weekly"],
  [/^\/products\/.+/, 0.6, "monthly"],
  [/^\/contact\/$/, 0.5, "yearly"],
];

/** Old Shopify bin-size collections, now a filter on Trade Waste Lids. */
const LEGACY_SIZE_COLLECTIONS = {
  "500-litre-bin-lid": "500L",
  "660-litre-bin-lid": "660L",
  "770-litre-bin-lid": "770L",
  "820-litre-bin-lid": "820L",
  "940-litre-bin-lid": "940L",
  "1100-litre-bin-lid": "1100L",
  "1280-litre-bin-lid": "1280L",
  "1700-litre-bin-lids": "1700L",
};

/**
 * The source files behind each page, so its sitemap <lastmod> is the date its
 * content last changed. Products live in their category's JSON file.
 * @type {Map<string, string[]>}
 */
const SOURCES = new Map([
  ["/", ["src/pages/index.astro"]],
  ["/collections/", ["src/pages/collections/index.astro", "src/content/categories"]],
  ["/contact/", ["src/pages/contact.astro"]],
  ["/privacy/", ["src/pages/privacy.astro"]],
]);
for (const f of readdirSync("./src/content/categories").filter((f) => f.endsWith(".json"))) {
  const file = `src/content/categories/${f}`;
  SOURCES.set(`/collections/${f.slice(0, -5)}/`, [file]);
  /** @type {{ products: { id: string }[] }} */
  const { products } = JSON.parse(readFileSync(file, "utf8"));
  for (const { id } of products) SOURCES.set(`/products/${id}/`, [file]);
}

// https://astro.build/config
export default defineConfig({
  output: "static",
  site: SITE_URL,
  trailingSlash: "always",
  build: { format: "directory" },
  // Astro 7 defaults to "jsx", which can drop spaces between inline elements.
  compressHTML: true,
  // GitHub Pages can't send real redirects, so these become small HTML pages
  // that forward visitors (and search engines) from the old Shopify URLs.
  redirects: {
    "/collections/all": "/collections/",
    "/collections/all-products": "/collections/",
    "/collections/frontpage": "/",
    "/collections/bin-lids": "/collections/#lids",
    "/collections/four-wheeled-container-lid": "/collections/trade-waste-lids/",
    ...Object.fromEntries(
      Object.entries(LEGACY_SIZE_COLLECTIONS).map(([handle, size]) => [
        `/collections/${handle}`,
        `/collections/trade-waste-lids/?size=${size}`,
      ]),
    ),
    "/pages/contact": "/contact/",
    "/policies/contact-information": "/contact/",
    "/policies/privacy-policy": "/privacy/",
    "/policies/terms-of-service": "/contact/",
    "/policies/refund-policy": "/contact/",
    "/policies/shipping-policy": "/contact/",
    "/cart": "/",
    "/account": "/",
    // Products that kept Shopify's duplicated "-copy" handles until 10 Oct 2026.
    "/products/bfd3952-curved-bar-copy-copy": "/products/bfd4043-curved-bar/",
    "/products/bfd1845-curved-bar-copy": "/products/bfd3952-curved-bar/",
    "/products/bfd2658-skip-lug-copy": "/products/bfd5045-skip-lug/",
    "/products/bfd1187-skip-lug-copy": "/products/bfd2658-skip-lug/",
    "/products/rel-master-1014mm-x-1299mm-eurocontainer-copy": "/products/rel-slave-973mm-x-1295mm-eurocontainer/",
    "/products/5-8-ratchet-load-binder-yellow-copy": "/products/5-8-ratchet-load-binder-yellow/",
    // Duplicate listing of the MG1100 lid, merged on 20 Oct 2026.
    "/products/1100l-trade-waste-container-lid": "/products/1100l-trade-waste-lid-1231mm-x-986mm/",
  },
  integrations: [
    sitemap({
      // The search page is noindex, so keep it out of the sitemap.
      filter: (page) => !page.endsWith("/search/"),
      serialize(item) {
        const { pathname } = new URL(item.url);
        const match = PRIORITIES.find(([pattern]) => pattern.test(pathname));
        item.priority = match ? match[1] : 0.5;
        item.changefreq = /** @type {any} */ (match ? match[2] : "yearly");
        const sources = SOURCES.get(pathname);
        const lastmod = sources && lastChanged(sources);
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
    icon(),
  ],
  vite: {
    // Cast: Tailwind's plugin is typed against a newer Vite than Astro 5 bundles.
    plugins: [/** @type {any} */ (tailwindcss())],
  },
});
