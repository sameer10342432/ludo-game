const http = require('http');
const fs = require('fs');
const path = require('path');

const DIST = path.join(__dirname, '..', 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json',
};

function serve(req, res) {
  const urlPath = req.url.split('?')[0];

  if (urlPath === '/status') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('packager-status:running');
    return;
  }

  let filePath = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, 'index.html');
  }

  try {
    const data = fs.readFileSync(filePath);
    const ext = path.extname(filePath);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000',
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}

const server1 = http.createServer(serve);
const server2 = http.createServer(serve);

server1.listen(5000, '0.0.0.0', () => {
  console.log('Server listening on port 5000');
});

server2.listen(8081, '0.0.0.0', () => {
  console.log('Server listening on port 8081');
});

setInterval(() => {
  console.log(`[heartbeat] ${new Date().toISOString()} - alive on :5000 & :8081`);
}, 10000);

server1.on('error', (err) => {
  console.error(`Port 5000 error: ${err.code}`);
});

server2.on('error', (err) => {
  console.error(`Port 8081 error: ${err.code}`);
});
