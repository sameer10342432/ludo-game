const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const METRO_PORT = 19006;
const BACKEND_PORT = 5000;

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

ensureExpoRouterAssets();

const backend = spawn('npx', ['tsx', 'server/index.ts'], {
  env: { ...process.env, NODE_ENV: 'development' },
  stdio: 'inherit',
  cwd: process.cwd(),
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

function cleanup() {
  try { backend.kill(); } catch (e) {}
  try { metro.kill(); } catch (e) {}
  process.exit(0);
}

backend.on('exit', (code) => console.log(`Backend exited (${code})`));
metro.on('exit', (code) => { console.log(`Metro exited (${code})`); cleanup(); });

process.on('SIGTERM', cleanup);
process.on('SIGINT', cleanup);
