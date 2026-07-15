import http from "http";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import getSongsByMood from "./moodMusic.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const homepage = readFileSync(join(__dirname, "public", "index.html"));

const PORT = Number(process.env.PORT) || 3000;

const apiInfo = JSON.stringify({
  message: "Moodify API is running",
  endpoint: "GET /api/music?mood=happy",
  moods: [
    "happy",
    "sad",
    "energetic",
    "relaxed",
    "romantic",
    "angry",
    "focused",
  ],
  example: `http://localhost:${PORT}/api/music?mood=happy`,
});

function createServer() {
  return http.createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(
      req.url ?? "/",
      `http://localhost:${PORT}`
    );

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }

    if (pathname === "/" || pathname === "/index.html") {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(homepage);
    }

    if (pathname === "/api") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(apiInfo);
    }

    if (pathname === "/api/music") {
      try {
        const mood = searchParams.get("mood") || "happy";
        const songs = await getSongsByMood(mood);

        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ mood, songs }));
      } catch (error) {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: error.message }));
      }
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        error: "Not Found",
        hint: `Use GET http://localhost:${PORT}/api/music?mood=happy`,
      })
    );
  });
}

const server = createServer();

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Run: npm run stop — then npm run dev`
    );
  } else {
    console.error(error.message);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Moodify running at http://localhost:${PORT}`);
  console.log(`Postman URL: http://localhost:${PORT}/api/music?mood=happy`);
});
