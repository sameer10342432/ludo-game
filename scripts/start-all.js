const { spawn, execSync } = require('child_process');
const http = require('http');
const httpProxy = require('http-proxy');
const fs = require('fs');
const path = require('path');
const net = require('net');

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});
process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});

const METRO_PORT = 19006;
const PROXY_PORT = 8080;
const BACKEND_PORT = 5000;

function findAndKillPort(port) {
  try {
    const output = execSync(
      `ss -tlnp 2>/dev/null | grep ':${port} ' || true`,
      { encoding: 'utf8' }
    );
    const pidMatch = output.match(/pid=(\d+)/);
    if (pidMatch) {
      const pid = parseInt(pidMatch[1]);
      if (pid !== process.pid) {
        try { process.kill(pid, 'SIGKILL'); } catch (e) {}
        console.log(`Killed process ${pid} on port ${port}`);
      }
    }
  } catch (e) {}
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
      sock.once('error', () => { sock.destroy(); resolve(); });
      sock.once('timeout', () => { sock.destroy(); resolve(); });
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

  for (const port of [PROXY_PORT, METRO_PORT, BACKEND_PORT]) {
    findAndKillPort(port);
  }
  for (const port of [PROXY_PORT, METRO_PORT, BACKEND_PORT]) {
    await waitForPortFree(port);
  }

  const backend = spawn('npx', ['tsx', 'server/index.ts'], {
    env: { ...process.env, NODE_ENV: 'development' },
    stdio: 'inherit',
    cwd: process.cwd(),
  });
  console.log(`Backend starting (PID ${backend.pid})...`);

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

  server.listen(PROXY_PORT, '0.0.0.0', () => {
    console.log(`Proxy server ready on port ${PROXY_PORT} -> Metro on ${METRO_PORT}`);
  });

  const expoEnv = {
    ...process.env,
    EXPO_PACKAGER_PROXY_URL: `https://${process.env.REPLIT_DEV_DOMAIN}`,
    REACT_NATIVE_PACKAGER_HOSTNAME: process.env.REPLIT_DEV_DOMAIN,
    EXPO_PUBLIC_DOMAIN: `${process.env.REPLIT_DEV_DOMAIN}:${BACKEND_PORT}`,
  };

  const metro = spawn('npx', ['expo', 'start', '--localhost', '--port', String(METRO_PORT)], {
    env: expoEnv,
    stdio: 'inherit',
    cwd: process.cwd(),
  });
  console.log(`Metro starting (PID ${metro.pid})...`);

  let shuttingDown = false;

  function cleanup() {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log('Shutting down...');
    try { backend.kill(); } catch (e) {}
    try { metro.kill(); } catch (e) {}
    server.close();
    setTimeout(() => process.exit(0), 1000);
  }

  backend.on('exit', (code) => {
    console.log(`Backend exited with code ${code}`);
    if (!shuttingDown) {
      console.log('Restarting backend...');
      const newBackend = spawn('npx', ['tsx', 'server/index.ts'], {
        env: { ...process.env, NODE_ENV: 'development' },
        stdio: 'inherit',
        cwd: process.cwd(),
      });
      newBackend.on('exit', (c) => console.log(`Backend re-exited: ${c}`));
    }
  });

  metro.on('exit', (code) => {
    if (!shuttingDown) {
      console.log(`Metro exited with code ${code}, shutting down.`);
      cleanup();
    }
  });

  process.on('SIGTERM', cleanup);
  process.on('SIGINT', cleanup);
}

main().catch((err) => {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
