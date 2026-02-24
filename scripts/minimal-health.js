const http = require('http');
const { spawn } = require('child_process');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('packager-status:running');
});

server.listen(8081, '0.0.0.0', () => {
  console.log('Health server ready on 8081');
  
  const env = {
    ...process.env,
    EXPO_PACKAGER_PROXY_URL: `https://${process.env.REPLIT_DEV_DOMAIN}`,
    REACT_NATIVE_PACKAGER_HOSTNAME: process.env.REPLIT_DEV_DOMAIN,
    EXPO_PUBLIC_DOMAIN: `${process.env.REPLIT_DEV_DOMAIN}:5000`,
  };

  const metro = spawn('npx', ['expo', 'start', '--localhost', '--port', '19006'], {
    env,
    stdio: 'inherit',
    cwd: process.cwd(),
  });

  metro.on('exit', (code) => {
    process.exit(code || 0);
  });
});
