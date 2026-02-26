const { spawn, execSync, execFileSync } = require('child_process');
const http = require('http');
const httpProxy = require('http-proxy');
const fs = require('fs');
const path = require('path');
const net = require('net');

const METRO_PORT = 19006;
const HEALTH_PORT = 8081;

function findAndKillPort(port) {
  try {
    const output = execSync(
      `ss -tlnp 2>/dev/null | grep ':${port} ' || true`,
      { encoding: 'utf8' }
    );
    const pidMatch = output.match(/pid=(\d+)/);
    if (pidMatch) {
      try { process.kill(parseInt(pidMatch[1]), 'SIGKILL'); } catch (e) {}
      console.log(`Killed process ${pidMatch[1]} on port ${port}`);
    }
  } catch (e) {
    try {
      execSync(`fuser -k ${port}/tcp 2>/dev/null`, { stdio: 'ignore' });
    } catch (e2) {}
  }
}

function waitForPortFree(port, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    function check() {
      const sock = new net.Socket();
      sock.setTimeout(500);
      sock.once('connect', () => {
        sock.destroy();
        if (Date.now() - start > timeout) {
          reject(new Error(`Port ${port} still in use after ${timeout}ms`));
        } else {
          findAndKillPort(port);
          setTimeout(check, 1000);
        }
      });
      sock.once('error', () => {
        sock.destroy();
        resolve();
      });
      sock.once('timeout', () => {
        sock.destroy();
        resolve();
      });
      sock.connect(port, '127.0.0.1');
    }
    check();
  });
}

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

async function main() {
  ensureExpoRouterAssets();

  findAndKillPort(HEALTH_PORT);
  findAndKillPort(METRO_PORT);

  await waitForPortFree(HEALTH_PORT);
  await waitForPortFree(METRO_PORT);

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

  server.listen(HEALTH_PORT, '0.0.0.0', () => {
    console.log(`Health + proxy server ready on port ${HEALTH_PORT} -> Metro on ${METRO_PORT}`);
  });

  const metro = spawn('npx', ['expo', 'start', '--localhost', '--port', String(METRO_PORT)], {
    env,
    stdio: 'inherit',
    cwd: process.cwd(),
  });

  metro.on('exit', (code) => {
    server.close();
    process.exit(code || 0);
  });

  function cleanup() {
    metro.kill();
    server.close();
  }

  process.on('SIGTERM', cleanup);
  process.on('SIGINT', cleanup);
}

main().catch((err) => {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
