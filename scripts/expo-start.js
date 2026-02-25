const { spawn } = require('child_process');
const http = require('http');
const httpProxy = require('http-proxy');

const METRO_PORT = 19006;
const HEALTH_PORT = 8081;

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

process.on('SIGTERM', () => {
  metro.kill();
  server.close();
});

process.on('SIGINT', () => {
  metro.kill();
  server.close();
});
