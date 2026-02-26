// server/index.ts
import express from "express";

// server/routes.ts
import { createServer } from "node:http";
async function registerRoutes(app2) {
  const httpServer = createServer(app2);
  return httpServer;
}

// server/index.ts
import * as fs from "fs";
import * as path from "path";
import { createProxyMiddleware } from "http-proxy-middleware";
var app = express();
var log = console.log;
function setupCors(app2) {
  app2.use((req, res, next) => {
    const origins = /* @__PURE__ */ new Set();
    if (process.env.REPLIT_DEV_DOMAIN) {
      origins.add(`https://${process.env.REPLIT_DEV_DOMAIN}`);
    }
    if (process.env.REPLIT_DOMAINS) {
      process.env.REPLIT_DOMAINS.split(",").forEach((d) => {
        origins.add(`https://${d.trim()}`);
      });
    }
    const origin = req.header("origin");
    const isLocalhost = origin?.startsWith("http://localhost:") || origin?.startsWith("http://127.0.0.1:");
    if (origin && (origins.has(origin) || isLocalhost)) {
      res.header("Access-Control-Allow-Origin", origin);
      res.header(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS"
      );
      res.header("Access-Control-Allow-Headers", "Content-Type");
      res.header("Access-Control-Allow-Credentials", "true");
    }
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });
}
function setupBodyParsing(app2) {
  app2.use(
    express.json({
      verify: (req, _res, buf) => {
        req.rawBody = buf;
      }
    })
  );
  app2.use(express.urlencoded({ extended: false }));
}
function setupRequestLogging(app2) {
  app2.use((req, res, next) => {
    const start = Date.now();
    const path2 = req.path;
    let capturedJsonResponse = void 0;
    const originalResJson = res.json;
    res.json = function(bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };
    res.on("finish", () => {
      if (!path2.startsWith("/api")) return;
      const duration = Date.now() - start;
      let logLine = `${req.method} ${path2} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    });
    next();
  });
}
function configureExpoAndLanding(app2) {
  log("Serving static web build + proxying Expo Go requests to Metro");
  const distPath = path.resolve(process.cwd(), "dist");
  const metroProxy = createProxyMiddleware({
    target: "http://localhost:19006",
    changeOrigin: true,
    ws: true,
    on: {
      error: (_err, _req, res) => {
        if (res && !res.headersSent && typeof res.status === "function") {
          res.status(502).send("Metro starting up...");
        }
      }
    }
  });
  app2.use((req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    const platform = req.header("expo-platform");
    const isNativeClient = platform === "ios" || platform === "android";
    if (isNativeClient) {
      return metroProxy(req, res, next);
    }
    const staticFilePath = path.join(distPath, req.path);
    const isStaticFile = req.path !== "/" && fs.existsSync(staticFilePath) && fs.statSync(staticFilePath).isFile();
    if (!isStaticFile) {
      const metroOnlyPaths = [
        "/packager-status",
        "/symbolicate",
        "/open-stack-frame",
        "/inspector",
        "/json",
        "/json/version",
        "/json/list"
      ];
      const isMetroPath = metroOnlyPaths.includes(req.path) || req.path.endsWith(".bundle") || req.path.endsWith(".map") || req.path.startsWith("/__") || req.path.startsWith("/assets/");
      if (isMetroPath) {
        return metroProxy(req, res, next);
      }
    }
    next();
  });
  app2.use(express.static(distPath));
  app2.use((_req, res, next) => {
    const indexPath = path.join(distPath, "index.html");
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    next();
  });
  log("Expo routing: static web from dist/, Metro paths -> Metro:19006");
}
function setupErrorHandler(app2) {
  app2.use((err, _req, res, next) => {
    const error = err;
    const status = error.status || error.statusCode || 500;
    const message = error.message || "Internal Server Error";
    console.error("Internal Server Error:", err);
    if (res.headersSent) {
      return next(err);
    }
    return res.status(status).json({ message });
  });
}
(async () => {
  setupCors(app);
  setupBodyParsing(app);
  setupRequestLogging(app);
  app.get("/status", (_req, res) => {
    res.status(200).send("packager-status:running");
  });
  configureExpoAndLanding(app);
  const server = await registerRoutes(app);
  setupErrorHandler(app);
  const port = parseInt(process.env.PORT || "5000", 10);
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      log(`Port ${port} already in use - another instance is running. Standing by.`);
      setInterval(() => {
      }, 6e4);
    } else {
      console.error(err);
      process.exit(1);
    }
  });
  server.listen(
    {
      port,
      host: "0.0.0.0"
    },
    () => {
      log(`express server serving on port ${port}`);
    }
  );
})();
