import { useCallback, useEffect, useRef, useState } from 'react';
import type { ClientCommand, Note, ServerEvent } from '@collab-board/shared';
import type { UINote } from '../types';

const WS_URL = (import.meta as Record<string, any>).env?.VITE_WS_URL ?? 'ws://localhost:8080';
const COLORS = ['bg-yellow-200', 'bg-pink-200', 'bg-blue-200', 'bg-green-200', 'bg-purple-200', 'bg-orange-200'];
const DEFAULT_W = 280;
const DEFAULT_H = 280;

function randomColor() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

function loadUIExtras(id: string): { color: string; width: number; height: number } {
  try {
    const s = localStorage.getItem(`ui:${id}`);
    if (s) return JSON.parse(s);
  } catch { /* ignore */ }
  return { color: randomColor(), width: DEFAULT_W, height: DEFAULT_H };
}

function saveUIExtras(id: string, extras: { color: string; width: number; height: number }) {
  localStorage.setItem(`ui:${id}`, JSON.stringify(extras));
}

function toUI(note: Note): UINote {
  return { ...note, ...loadUIExtras(note.id) };
}

export function useBoard() {
  const [notes, setNotes] = useState<Record<string, UINote>>({});
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const pendingOps = useRef(new Set<string>());

  const send = useCallback((command: ClientCommand) => {
    wsRef.current?.send(JSON.stringify(command));
  }, []);

  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    function connect() {
      ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => setConnected(true);

      ws.onmessage = (e) => {
        const event: ServerEvent = JSON.parse(e.data as string);

        switch (event.type) {
          case 'board.snapshot':
            setNotes(
              Object.fromEntries(Object.values(event.board.notes).map(n => [n.id, toUI(n)]))
            );
            break;

          case 'note.created':
            setNotes(prev => ({ ...prev, [event.note.id]: toUI(event.note) }));
            pendingOps.current.delete(event.opId);
            break;

          case 'note.moved':
            setNotes(prev => {
              const n = prev[event.id];
              if (!n) return prev;
              return { ...prev, [event.id]: { ...n, x: event.x, y: event.y, version: event.version, updatedAt: event.updatedAt } };
            });
            pendingOps.current.delete(event.opId);
            break;

          case 'note.edited':
            setNotes(prev => {
              const n = prev[event.id];
              if (!n) return prev;
              return { ...prev, [event.id]: { ...n, text: event.text, version: event.version, updatedAt: event.updatedAt } };
            });
            pendingOps.current.delete(event.opId);
            break;

          case 'note.deleted':
            setNotes(prev => {
              const next = { ...prev };
              delete next[event.id];
              return next;
            });
            pendingOps.current.delete(event.opId);
            break;

          case 'error':
            console.error('[ws] server error:', event);
            if (event.opId) pendingOps.current.delete(event.opId);
            break;
        }
      };

      ws.onclose = () => {
        setConnected(false);
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onerror = () => ws.close();
    }

    connect();
    return () => {
      clearTimeout(reconnectTimer);
      ws.close();
    };
  }, []);

  const createNote = useCallback(() => {
    const id = crypto.randomUUID();
    const opId = crypto.randomUUID();
    const color = randomColor();
    const x = Math.random() * 300 + 100;
    const y = Math.random() * 200 + 150;

    saveUIExtras(id, { color, width: DEFAULT_W, height: DEFAULT_H });

    // 楽観的更新: サーバの返事を待たず即反映（ADR-0002）
    setNotes(prev => ({
      ...prev,
      [id]: { id, text: '', x, y, version: 0, updatedAt: new Date().toISOString(), color, width: DEFAULT_W, height: DEFAULT_H },
    }));
    pendingOps.current.add(opId);
    send({ type: 'note.create', opId, note: { id, text: '', x, y } });
  }, [send]);

  const moveNote = useCallback((id: string, x: number, y: number) => {
    const opId = crypto.randomUUID();
    setNotes(prev => {
      const n = prev[id];
      if (!n) return prev;
      return { ...prev, [id]: { ...n, x, y } };
    });
    pendingOps.current.add(opId);
    send({ type: 'note.move', opId, id, x, y });
  }, [send]);

  const editNote = useCallback((id: string, text: string) => {
    const opId = crypto.randomUUID();
    setNotes(prev => {
      const n = prev[id];
      if (!n) return prev;
      return { ...prev, [id]: { ...n, text } };
    });
    pendingOps.current.add(opId);
    send({ type: 'note.edit', opId, id, text });
  }, [send]);

  const deleteNote = useCallback((id: string) => {
    const opId = crypto.randomUUID();
    setNotes(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    localStorage.removeItem(`ui:${id}`);
    pendingOps.current.add(opId);
    send({ type: 'note.delete', opId, id });
  }, [send]);

  const resizeNote = useCallback((id: string, width: number, height: number) => {
    setNotes(prev => {
      const n = prev[id];
      if (!n) return prev;
      const updated = { ...n, width, height };
      saveUIExtras(id, { color: n.color, width, height });
      return { ...prev, [id]: updated };
    });
  }, []);

  return {
    notes: Object.values(notes),
    connected,
    createNote,
    moveNote,
    editNote,
    deleteNote,
    resizeNote,
  };
}
