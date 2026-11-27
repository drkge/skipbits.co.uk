import type { APIRoute } from "astro";

const getRobotsTxt = (sitemapURL: URL) => `
# Search engines and AI assistants are welcome. /llms.txt is a plain-text index of this site.
User-agent: *
Allow: /

Sitemap: ${sitemapURL.href}
`;

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL("sitemap-index.xml", site);
  return new Response(getRobotsTxt(sitemapURL));
};
