const { spawn } = require('child_process');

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
