import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { kv } from "@vercel/kv";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.post("/api/stats", async (req, res) => {
    try {
      const { userType, resolved, observations } = req.body;
      const date = new Date().toLocaleDateString('es-AR');
      
      const stats = {
        date,
        userType,
        resolved,
        observations: observations || ""
      };

      // Push to a list in KV
      await kv.lpush("tabla_estadisticas", JSON.stringify(stats));
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error saving stats:", error);
      res.status(500).json({ error: "Failed to save statistics" });
    }
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const password = req.query.password;
      if (password !== "Energia25#") {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const statsList = await kv.lrange("tabla_estadisticas", 0, -1);
      const parsedStats = statsList.map((item: any) => typeof item === 'string' ? JSON.parse(item) : item);
      
      // Reverse to show newest first if needed, or keep order. 
      // lpush adds to head, so newest is at index 0.
      
      res.json(parsedStats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
