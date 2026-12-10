export type Crumb = { name: string; path: string };

/**
 * Wraps a page's primary JSON-LD node in an @graph together with a
 * BreadcrumbList, so every indexable page exposes its position in the site.
 */
export function withBreadcrumbs(
  siteUrl: string,
  node: Record<string, unknown>,
  crumbs: Crumb[],
  home: Crumb = { name: "Início", path: "/" },
): Record<string, unknown> {
  const { "@context": _context, ...primary } = node;
  const trail: Crumb[] = [home, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@graph": [
      primary,
      {
        "@type": "BreadcrumbList",
        itemListElement: trail.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: crumb.path === "/" ? siteUrl : `${siteUrl}${crumb.path}`,
        })),
      },
    ],
  };
}
