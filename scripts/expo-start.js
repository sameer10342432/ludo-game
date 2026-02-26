const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');

const METRO_PORT = 19006;
const BACKEND_PORT = 5000;
const HEALTH_PORT = 3001;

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

async function main() {
  const health = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
  });
  health.listen(HEALTH_PORT, '0.0.0.0', () => {
    console.log(`Health + proxy server ready on port ${HEALTH_PORT} -> Metro on ${METRO_PORT}`);
  });

  const metroUp = await isPortInUse(METRO_PORT);
  if (metroUp) {
    console.log(`Metro already running on port ${METRO_PORT}. Standing by.`);
    setInterval(() => {}, 60000);
    return;
  }

  const env = {
    ...process.env,
    EXPO_PACKAGER_PROXY_URL: `https://${process.env.REPLIT_DEV_DOMAIN}`,
    REACT_NATIVE_PACKAGER_HOSTNAME: process.env.REPLIT_DEV_DOMAIN,
    EXPO_PUBLIC_DOMAIN: `${process.env.REPLIT_DEV_DOMAIN}:${BACKEND_PORT}`,
  };

  console.log('Starting Metro dev server...');
  const metro = spawn('npx', ['expo', 'start', '--localhost', '--port', String(METRO_PORT)], {
    env,
    stdio: 'inherit',
    cwd: process.cwd(),
  });

  metro.on('exit', (code) => {
    console.log(`Metro exited with code ${code}`);
    health.close();
    process.exit(code || 0);
  });

  process.on('SIGTERM', () => { metro.kill(); health.close(); });
  process.on('SIGINT', () => { metro.kill(); health.close(); });
}

main().catch((err) => {
  console.error('Startup error:', err.message);
  process.exit(1);
});
