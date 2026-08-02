// フロント・バック共通の型契約。この型を破る実装は層2（AI指揮ログ）の記録材料になる。

export interface Note {
  id: string;       // クライアント生成 UUID（ADR-0002）
  text: string;
  x: number;
  y: number;
  version: number;
  updatedAt: string; // ISO 8601
}

export interface BoardState {
  boardId: string;
  notes: Record<string, Note>; // id辞書（ADR-0003）
}

// ── Commands: Client → Server ──────────────────────────────────────────────

export interface NoteCreateCommand {
  type: 'note.create';
  opId: string;
  note: Pick<Note, 'id' | 'text' | 'x' | 'y'>;
}

export interface NoteMoveCommand {
  type: 'note.move';
  opId: string;
  id: string;
  x: number;
  y: number;
}

export interface NoteEditCommand {
  type: 'note.edit';
  opId: string;
  id: string;
  text: string;
}

export interface NoteDeleteCommand {
  type: 'note.delete';
  opId: string;
  id: string;
}

export type ClientCommand =
  | NoteCreateCommand
  | NoteMoveCommand
  | NoteEditCommand
  | NoteDeleteCommand;

// ── Events: Server → Client ────────────────────────────────────────────────

export interface BoardSnapshotEvent {
  type: 'board.snapshot';
  board: BoardState;
}

export interface NoteCreatedEvent {
  type: 'note.created';
  opId: string;
  note: Note;
}

export interface NoteMovedEvent {
  type: 'note.moved';
  opId: string;
  id: string;
  x: number;
  y: number;
  version: number;
  updatedAt: string;
}

export interface NoteEditedEvent {
  type: 'note.edited';
  opId: string;
  id: string;
  text: string;
  version: number;
  updatedAt: string;
}

export interface NoteDeletedEvent {
  type: 'note.deleted';
  opId: string;
  id: string;
}

// LWWでは競合による拒否は原理上発生しないため ErrorReason に version_conflict はない（ADR-0001）
export type ErrorReason = 'invalid_message' | 'note_not_found' | 'internal';

export interface ErrorEvent {
  type: 'error';
  opId?: string;
  reason: ErrorReason;
  message?: string;
}

export type ServerEvent =
  | BoardSnapshotEvent
  | NoteCreatedEvent
  | NoteMovedEvent
  | NoteEditedEvent
  | NoteDeletedEvent
  | ErrorEvent;
