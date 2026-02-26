const { spawn, execSync } = require('child_process');
const http = require('http');
const httpProxy = require('http-proxy');
const fs = require('fs');
const path = require('path');

const METRO_PORT = 19006;
const HEALTH_PORT = 8081;

function killPort(port) {
  try {
    execSync(`fuser -k ${port}/tcp 2>/dev/null`, { stdio: 'ignore' });
  } catch (e) {}
}

killPort(HEALTH_PORT);
killPort(METRO_PORT);

function ensureExpoRouterAssets() {
  const minimalPng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
  const assetsDir = path.join(process.cwd(), 'node_modules', 'expo-router', 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });
  const assets = [
    'arrow_down.png', 'error.png', 'file.png', 'forward.png',
    'logotype.png', 'pkg.png', 'sitemap.png', 'unmatched.png',
  ];
  for (const asset of assets) {
    const filePath = path.join(assetsDir, asset);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, minimalPng);
    }
  }
}

ensureExpoRouterAssets();

const env = {
  ...process.env,
  EXPO_PACKAGER_PROXY_URL: `https://${process.env.REPLIT_DEV_DOMAIN}`,
  REACT_NATIVE_PACKAGER_HOSTNAME: process.env.REPLIT_DEV_DOMAIN,
  EXPO_PUBLIC_DOMAIN: `${process.env.REPLIT_DEV_DOMAIN}:5000`,
};

const proxy = httpProxy.createProxyServer({ target: `http://localhost:${METRO_PORT}`, ws: true });

proxy.on('error', (err, req, res) => {
  if (res && !res.headersSent) {
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end('Metro is starting, please wait...');
  }
});

const server = http.createServer((req, res) => {
  if (req.url === '/status' || req.url === '/status/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
    return;
  }
  proxy.web(req, res);
});

server.on('upgrade', (req, socket, head) => {
  proxy.ws(req, socket, head);
});

function startServer(retries = 5) {
  server.listen(HEALTH_PORT, '0.0.0.0', () => {
    console.log(`Health + proxy server ready on port ${HEALTH_PORT} -> Metro on ${METRO_PORT}`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && retries > 0) {
      console.log(`Port ${HEALTH_PORT} busy, retrying in 2s... (${retries} left)`);
      server.close();
      killPort(HEALTH_PORT);
      setTimeout(() => {
        startServer(retries - 1);
      }, 2000);
    } else {
      console.error(err);
      process.exit(1);
    }
  });
}

startServer();

const metro = spawn('npx', ['expo', 'start', '--localhost', '--port', String(METRO_PORT)], {
  env,
  stdio: 'inherit',
  cwd: process.cwd(),
});

metro.on('exit', (code) => {
  server.close();
  process.exit(code || 0);
});

process.on('SIGTERM', () => {
  metro.kill();
  server.close();
});

process.on('SIGINT', () => {
  metro.kill();
  server.close();
});
