const statusBadge = document.querySelector('#status');
const connectionButton = document.querySelector('#connection-button');
const clearButton = document.querySelector('#clear-button');
const events = document.querySelector('#events');
const form = document.querySelector('#message-form');
const message = document.querySelector('#message');
const sendButton = document.querySelector('#send-button');

const endpoint = new URL('/ws', window.location.href);
endpoint.protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
document.querySelector('#endpoint').textContent = endpoint.href;

const clock = new Intl.DateTimeFormat('es-AR', { timeStyle: 'medium' });
let socket = null;

function setStatus(state, label, buttonLabel) {
  const connected = state === 'open';
  statusBadge.dataset.state = state;
  statusBadge.textContent = label;
  connectionButton.textContent = buttonLabel;
  connectionButton.disabled = state === 'connecting' || state === 'closing';
  message.disabled = !connected;
  sendButton.disabled = !connected;
}

function addEvent(kind, label, text) {
  const row = document.createElement('li');
  row.dataset.kind = kind;

  const time = document.createElement('time');
  const now = new Date();
  time.dateTime = now.toISOString();
  time.textContent = clock.format(now);

  const direction = document.createElement('span');
  direction.className = 'direction';
  direction.textContent = label;

  const payload = document.createElement('span');
  payload.textContent = text;

  row.append(time, direction, payload);
  events.append(row);
  if (events.children.length > 100) {
    events.firstElementChild.remove();
  }
  events.scrollTop = events.scrollHeight;
  clearButton.disabled = false;
}

function connect() {
  setStatus('connecting', 'Conectando…', 'Conectando…');
  socket = new WebSocket(endpoint);

  socket.addEventListener('open', () => {
    setStatus('open', 'Conectado', 'Desconectar');
    addEvent('system', 'Conexión', 'WebSocket abierto.');
  });

  socket.addEventListener('message', (event) => {
    addEvent('incoming', 'Recibido', event.data);
  });

  socket.addEventListener('error', () => {
    addEvent('system', 'Error', 'Falló la conexión con el servidor.');
  });

  socket.addEventListener('close', (event) => {
    socket = null;
    setStatus('closed', 'Desconectado', 'Conectar');
    addEvent('system', 'Conexión', `WebSocket cerrado (${event.code}).`);
  });
}

connectionButton.addEventListener('click', () => {
  if (socket === null) {
    connect();
    return;
  }
  setStatus('closing', 'Desconectando…', 'Desconectando…');
  socket.close(1000);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (socket?.readyState !== WebSocket.OPEN) return;

  socket.send(message.value);
  addEvent('outgoing', 'Enviado', message.value);
  message.value = '';
  message.focus();
});

clearButton.addEventListener('click', () => {
  events.replaceChildren();
  clearButton.disabled = true;
});

connect();
