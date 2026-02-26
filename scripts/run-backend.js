const net = require('net');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = parseInt(process.env.PORT || '5000', 10);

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
  const inUse = await isPortInUse(PORT);
  if (inUse) {
    console.log(`Backend already running on port ${PORT}`);
    setInterval(() => {}, 60000);
    return;
  }

  ensureExpoRouterAssets();

  console.log(`Starting backend on port ${PORT}...`);
  const child = spawn('npx', ['tsx', 'server/index.ts'], {
    env: { ...process.env, NODE_ENV: 'development' },
    stdio: 'inherit',
    cwd: process.cwd(),
  });

  child.on('exit', (code) => {
    console.log(`Backend exited with code ${code}`);
    process.exit(code || 0);
  });

  process.on('SIGTERM', () => child.kill());
  process.on('SIGINT', () => child.kill());
}

main().catch(console.error);
