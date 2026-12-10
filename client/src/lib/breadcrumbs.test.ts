import { describe, expect, it } from "vitest";
import { withBreadcrumbs } from "./breadcrumbs";

describe("withBreadcrumbs", () => {
  it("wraps the page node in a graph with an ordered BreadcrumbList", () => {
    const result = withBreadcrumbs(
      "https://example.com",
      { "@context": "https://schema.org", "@type": "WebPage", name: "Termos" },
      [{ name: "Termos", path: "/termos" }],
    );
    const graph = result["@graph"] as Record<string, unknown>[];
    expect(graph[0]).toEqual({ "@type": "WebPage", name: "Termos" });
    expect(graph[1]).toMatchObject({
      "@type": "BreadcrumbList",
      itemListElement: [
        { position: 1, name: "Início", item: "https://example.com" },
        { position: 2, name: "Termos", item: "https://example.com/termos" },
      ],
    });
  });
});
