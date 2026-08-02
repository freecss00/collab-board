import type { Note } from '@collab-board/shared';

// サーバ同期の Note に UI-only フィールドを追加したフロント専用型
// color / width / height はサーバに送らず localStorage で管理する
export interface UINote extends Note {
  color: string;
  width: number;
  height: number;
}
