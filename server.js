const { readFileSync } = require('node:fs');
const { createServer } = require('node:http');
const { join } = require('node:path');
const { WebSocketServer } = require('ws');

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3000);
const basePath = (process.env.BASE_PATH || '').replace(/\/$/, '');

if (!/^(\/[a-zA-Z0-9_-]+)*$/.test(basePath)) {
  throw new Error('BASE_PATH debe ser una ruta como /pruenodejs');
}

const files = [
  ['/', 'index.html', 'text/html; charset=utf-8'],
  ['/style.css', 'style.css', 'text/css; charset=utf-8'],
  ['/app.js', 'app.js', 'text/javascript; charset=utf-8']
];
const routes = new Map(files.map(([route, filename, type]) => {
  const file = readFileSync(join(__dirname, 'public', filename));
  const body = route === '/'
    ? Buffer.from(file.toString('utf8').replace('{{basePath}}', `${basePath}/`))
    : file;
  return [route, { type, body }];
}));

function applicationPath(url) {
  const path = url.split('?')[0];
  if (basePath && (path === basePath || path.startsWith(`${basePath}/`))) {
    return path.slice(basePath.length) || '/';
  }
  return path;
}

const server = createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const file = routes.get(applicationPath(request.url));
  if (!file) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('No encontrado');
    return;
  }

  response.writeHead(200, {
    'Content-Type': file.type,
    'Content-Length': file.body.length,
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(file.body);
});

const sockets = new WebSocketServer({
  noServer: true,
  maxPayload: 16 * 1024
});

server.on('upgrade', (request, socket, head) => {
  if (applicationPath(request.url) !== '/ws') {
    socket.end('HTTP/1.1 404 Not Found\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
    return;
  }
  sockets.handleUpgrade(request, socket, head, (webSocket) => {
    sockets.emit('connection', webSocket);
  });
});

sockets.on('connection', (socket) => {
  socket.on('error', (error) => console.error('Error WebSocket:', error.message));
  socket.on('message', (data, isBinary) => {
    if (isBinary) {
      socket.close(1003, 'Solo se admite texto');
      return;
    }
    socket.send(data, { binary: false });
  });
});

server.listen(port, host, () => {
  const listeningPort = server.address()?.port;
  if (listeningPort === undefined) {
    console.log(`Prueba WebSocket iniciada en ${basePath || '/'}`);
    return;
  }
  const address = host.includes(':') ? `[${host}]` : host;
  console.log(`Prueba WebSocket en http://${address}:${listeningPort}${basePath}`);
});
