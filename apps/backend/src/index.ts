import { createServer } from 'http';
import { WebSocket, WebSocketServer } from 'ws';
import type { ClientCommand, ServerEvent } from '@collab-board/shared';
import { applyCommand, getSnapshot } from './board';

const PORT = Number(process.env.PORT ?? 8080);

// Create HTTP server
const server = createServer((req, res) => {
  // Handle HTTP requests
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Collab Board Backend - WebSocket server running');
});

// Attach WebSocket server to HTTP server
const wss = new WebSocketServer({ server });
const clients = new Set<WebSocket>();

function send(ws: WebSocket, event: ServerEvent): void {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(event));
}

function broadcast(event: ServerEvent): void {
  const payload = JSON.stringify(event);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) client.send(payload);
  }
}

wss.on('connection', (ws) => {
  clients.add(ws);
  // 接続時にスナップショットを送り、クライアントが現在のボード状態に追いつく
  send(ws, { type: 'board.snapshot', board: getSnapshot() });

  ws.on('message', (data) => {
    let command: ClientCommand;
    try {
      command = JSON.parse(data.toString()) as ClientCommand;
    } catch {
      send(ws, { type: 'error', reason: 'invalid_message' });
      return;
    }

    const event = applyCommand(command);

    if (event.type === 'error') {
      // エラーは送信者だけに返す
      send(ws, event);
    } else {
      // 確定イベントは全員にブロードキャスト（送信者含む）
      // 送信者は opId で自分の pending を解決する（ADR-0002）
      broadcast(event);
    }
  });

  ws.on('close', () => clients.delete(ws));
  ws.on('error', (err) => { console.error('ws error:', err); clients.delete(ws); });
});

server.listen(PORT, () => {
  console.log(`WebSocket server listening on ws://localhost:${PORT}`);
});

