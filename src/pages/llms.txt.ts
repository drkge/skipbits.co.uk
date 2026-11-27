import type { APIRoute } from "astro";
import { getCategories } from "@/lib/catalog";
import { BUSINESS, GROUPS, OUR_SITES, SITE_DESCRIPTION, SITE_URL } from "@/consts";

// A plain-text index of the site for AI assistants and answer engines (https://llmstxt.org).
export const GET: APIRoute = async () => {
  const categories = await getCategories();
  const parts = new Set(categories.flatMap((category) => category.own.map((product) => product.id))).size;
  const sections = GROUPS.map((group) =>
    [
      `## ${group.title}`,
      "",
      ...categories
        .filter((category) => category.group === group.id)
        .map((category) => `- [${category.title}](${SITE_URL}${category.href}): ${category.description} ${category.products.length} ${category.products.length === 1 ? "part" : "parts"}.`),
    ].join("\n"),
  );
  const body = [
    `# ${BUSINESS.name}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "## Key facts",
    "",
    `- ${BUSINESS.name} supplies ${parts} skip, container and bin parts across the UK, from ${BUSINESS.addressLines.slice(-2).join(", ")}.`,
    `- Part of ${BUSINESS.parent.name} (${BUSINESS.parent.href}).`,
    "- Prices are given on request: call or email with the part code and quantity.",
    `- Phone: ${BUSINESS.telephoneDisplay}. Email: ${BUSINESS.email}.`,
    `- Search every part by name or code: ${SITE_URL}/search/`,
    "",
    ...sections.flatMap((section) => [section, ""]),
    "## Related sites",
    "",
    ...OUR_SITES.filter((site) => !site.href.startsWith(SITE_URL)).map((site) => `- [${site.name}](${site.href}): ${site.blurb}.`),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
