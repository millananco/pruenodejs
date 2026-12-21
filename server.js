const { readFileSync } = require('node:fs');
const { createServer } = require('node:http');
const { join } = require('node:path');
const { WebSocketServer } = require('ws');

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3000);
const files = [
  ['/', 'index.html', 'text/html; charset=utf-8'],
  ['/style.css', 'style.css', 'text/css; charset=utf-8'],
  ['/app.js', 'app.js', 'text/javascript; charset=utf-8']
];
const routes = new Map(files.map(([route, filename, type]) => [
  route,
  { type, body: readFileSync(join(__dirname, 'public', filename)) }
]));

const server = createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const file = routes.get(request.url.split('?')[0]);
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
  server,
  path: '/ws',
  maxPayload: 16 * 1024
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
  const address = host.includes(':') ? `[${host}]` : host;
  console.log(`Prueba WebSocket en http://${address}:${server.address().port}`);
});
