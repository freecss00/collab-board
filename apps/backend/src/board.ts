import type { BoardState, ClientCommand, Note, ServerEvent } from '@collab-board/shared';

const board: BoardState = {
  boardId: 'default',
  notes: {},
};

function nowIso(): string {
  return new Date().toISOString();
}

export function getSnapshot(): BoardState {
  return board;
}

// LWW: 後着が勝つ。競合チェックなし、拒否なし（ADR-0001）
export function applyCommand(command: ClientCommand): ServerEvent {
  switch (command.type) {
    case 'note.create': {
      const note: Note = { ...command.note, version: 1, updatedAt: nowIso() };
      board.notes[note.id] = note;
      return { type: 'note.created', opId: command.opId, note };
    }

    case 'note.move': {
      const note = board.notes[command.id];
      if (!note) return { type: 'error', opId: command.opId, reason: 'note_not_found' };
      const updated: Note = { ...note, x: command.x, y: command.y, version: note.version + 1, updatedAt: nowIso() };
      board.notes[command.id] = updated;
      return { type: 'note.moved', opId: command.opId, id: command.id, x: updated.x, y: updated.y, version: updated.version, updatedAt: updated.updatedAt };
    }

    case 'note.edit': {
      const note = board.notes[command.id];
      if (!note) return { type: 'error', opId: command.opId, reason: 'note_not_found' };
      const updated: Note = { ...note, text: command.text, version: note.version + 1, updatedAt: nowIso() };
      board.notes[command.id] = updated;
      return { type: 'note.edited', opId: command.opId, id: command.id, text: updated.text, version: updated.version, updatedAt: updated.updatedAt };
    }

    case 'note.delete': {
      if (!board.notes[command.id]) return { type: 'error', opId: command.opId, reason: 'note_not_found' };
      delete board.notes[command.id];
      return { type: 'note.deleted', opId: command.opId, id: command.id };
    }
  }
}
