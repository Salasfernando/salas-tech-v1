import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getWebMcpTools,
  registerWebMcpTools,
  type ModelContextTool,
} from "./webmcp";

describe("WebMCP browser agent tools", () => {
  const originalNavigator = globalThis.navigator;
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;

  afterEach(() => {
    Object.defineProperty(globalThis, "navigator", {
      value: originalNavigator,
      configurable: true,
    });
    Object.defineProperty(globalThis, "document", {
      value: originalDocument,
      configurable: true,
    });
    Object.defineProperty(globalThis, "window", {
      value: originalWindow,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it("exposes 5 structured WebMCP tools with valid schemas and working executors", async () => {
    const tools = getWebMcpTools();
    expect(tools).toHaveLength(5);

    for (const tool of tools) {
      expect(tool.name.length).toBeGreaterThan(0);
      expect(tool.description.length).toBeGreaterThan(10);
      expect(tool.inputSchema).toHaveProperty("type", "object");
      expect(typeof tool.execute).toBe("function");
    }

    const servicesRes = await tools
      .find((t) => t.name === "list_services")!
      .execute();
    const servicesJson = JSON.parse(servicesRes.content[0].text);
    expect(servicesJson.services).toHaveLength(4);

    const projectsRes = await tools
      .find((t) => t.name === "list_projects")!
      .execute({ query: "gemini" });
    const projectsJson = JSON.parse(projectsRes.content[0].text);
    expect(projectsJson.total).toBeGreaterThanOrEqual(1);

    const companyRes = await tools
      .find((t) => t.name === "get_company_info")!
      .execute();
    const companyJson = JSON.parse(companyRes.content[0].text);
    expect(companyJson.contact.email).toBe("contato@salastech.com.br");

    const notesRes = await tools
      .find((t) => t.name === "search_technical_notes")!
      .execute({ category: "SEO" });
    const notesJson = JSON.parse(notesRes.content[0].text);
    expect(notesJson.total).toBeGreaterThanOrEqual(1);

    const inquiryRes = await tools
      .find((t) => t.name === "build_project_inquiry")!
      .execute({ projectType: "automacao", summary: "Bot WhatsApp" });
    const inquiryJson = JSON.parse(inquiryRes.content[0].text);
    expect(inquiryJson.whatsappUrl).toContain("https://wa.me/5561981033420");
    expect(inquiryJson.mailtoUrl).toContain("mailto:contato@salastech.com.br");
  });

  it("registers all tools on navigator.modelContext without duplicate registration", () => {
    const registered: ModelContextTool[] = [];
    const registerTool = vi.fn((tool: ModelContextTool) => {
      registered.push(tool);
    });
    const mockContext = { registerTool };

    Object.defineProperty(globalThis, "window", {
      value: {},
      configurable: true,
    });
    Object.defineProperty(globalThis, "navigator", {
      value: { modelContext: mockContext },
      configurable: true,
    });
    Object.defineProperty(globalThis, "document", {
      value: { modelContext: mockContext },
      configurable: true,
    });

    const firstCount = registerWebMcpTools();
    const secondCount = registerWebMcpTools();

    expect(firstCount).toBe(5);
    expect(secondCount).toBe(0);
    expect(registerTool).toHaveBeenCalledTimes(5);
    expect(registered.map((t) => t.name)).toEqual([
      "list_services",
      "list_projects",
      "get_company_info",
      "search_technical_notes",
      "build_project_inquiry",
    ]);
  });
});
