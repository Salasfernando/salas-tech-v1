import { createServer } from "http";
import path from "path";
import { createApp } from "./app";

async function startServer() {
  const staticPath = path.resolve(process.cwd(), "dist");
  const app = createApp(staticPath);
  const server = createServer(app);

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
