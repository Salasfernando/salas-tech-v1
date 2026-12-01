import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { registerWebMcpTools } from "./lib/webmcp";
import "./index.css";
import "./motion.css";

registerWebMcpTools();

function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.replace(/\/+$/, "") || "/";
}

const rootElement = document.getElementById("root")!;
const isPrerendered = rootElement.dataset.prerendered === "true";
const prerenderedPath = normalizePath(rootElement.dataset.path || "");
const currentPath = normalizePath(window.location.pathname);

if (isPrerendered && prerenderedPath === currentPath) {
  hydrateRoot(rootElement, <App />);
} else {
  createRoot(rootElement).render(<App />);
}
