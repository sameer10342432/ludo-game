const http = require("http");
const fs = require("fs");
const path = require("path");

const DIST = path.join(__dirname, "dist");
const PORT = 5000;

const TYPES = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json",
};

const indexHtml = fs.readFileSync(path.join(DIST, "index.html"));

const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];

  if (url === "/status") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("packager-status:running");
  }

  let file = path.join(DIST, url);
  if (fs.existsSync(file) && !fs.statSync(file).isDirectory()) {
    const ext = path.extname(file);
    res.writeHead(200, {
      "Content-Type": TYPES[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=86400",
    });
    return res.end(fs.readFileSync(file));
  }

  res.writeHead(200, { "Content-Type": "text/html", "Cache-Control": "no-cache" });
  res.end(indexHtml);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("serving on port " + PORT);
});

setInterval(() => {
  process.stdout.write(".");
}, 10000);
