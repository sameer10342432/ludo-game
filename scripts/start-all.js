const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');

const METRO_PORT = 19006;
const BACKEND_PORT = 5000;
const HEALTH_PORT = 8081;

function isPortInUse(port) {
  return new Promise((resolve) => {
    const sock = new net.Socket();
    sock.setTimeout(1000);
    sock.once('connect', () => { sock.destroy(); resolve(true); });
    sock.once('error', () => { sock.destroy(); resolve(false); });
    sock.once('timeout', () => { sock.destroy(); resolve(false); });
    sock.connect(port, '127.0.0.1');
  });
}

function waitForPort(port, timeout = 15000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      isPortInUse(port).then(inUse => {
        if (inUse) return resolve();
        if (Date.now() - start > timeout) return reject(new Error(`Port ${port} timeout`));
        setTimeout(check, 500);
      });
    };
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
  for (const a of ['arrow_down.png','error.png','file.png','forward.png','logotype.png','pkg.png','sitemap.png','unmatched.png']) {
    const fp = path.join(assetsDir, a);
    if (!fs.existsSync(fp)) fs.writeFileSync(fp, minimalPng);
  }
}

async function main() {
  ensureExpoRouterAssets();

  const children = [];

  const backendUp = await isPortInUse(BACKEND_PORT);
  if (!backendUp) {
    console.log('Starting Express backend...');
    const backend = spawn('npx', ['tsx', 'server/index.ts'], {
      env: { ...process.env, NODE_ENV: 'development' },
      stdio: 'inherit',
      cwd: process.cwd(),
    });
    children.push(backend);
    backend.on('exit', (code) => console.log(`Backend exited (${code})`));

    try {
      await waitForPort(BACKEND_PORT);
      console.log(`Backend ready on port ${BACKEND_PORT}`);
    } catch {
      console.log('Backend starting, continuing...');
    }
  } else {
    console.log(`Backend already running on port ${BACKEND_PORT}`);
  }

  const metroUp = await isPortInUse(METRO_PORT);
  if (!metroUp) {
    console.log('Starting Metro dev server...');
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
    children.push(metro);
    metro.on('exit', (code) => console.log(`Metro exited (${code})`));
  } else {
    console.log(`Metro already running on port ${METRO_PORT}`);
  }

  const health = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
  });
  health.listen(HEALTH_PORT, '0.0.0.0', () => {
    console.log(`Health check ready on port ${HEALTH_PORT}`);
  });

  const cleanup = () => {
    children.forEach(c => { try { c.kill(); } catch(e) {} });
    health.close();
    process.exit(0);
  };
  process.on('SIGTERM', cleanup);
  process.on('SIGINT', cleanup);
}

main().catch((err) => {
  console.error('Startup error:', err.message);
  process.exit(1);
});
