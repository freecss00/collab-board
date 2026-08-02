# collab-board

リアルタイム共同編集ボード。付箋を複数人で同時に追加・移動・編集・削除できる。
転職ポートフォリオ。「実装力 × AIオーケストレーション」の実演が目的。

## スタック

| レイヤー | 技術 |
|---|---|
| フロント | React + TypeScript + Vite + Tailwind + shadcn/ui |
| バックエンド | Node.js + TypeScript + ws |
| 通信 | WebSocket |
| 競合解決 | Last-Write-Wins（ADR-0001） |
| 型共有 | `packages/shared/src/messages.ts` |

## モノレポ構成

```
packages/shared/   フロント・バック共通の型契約（messages.ts）
apps/frontend/     React クライアント
apps/backend/      Node WebSocket サーバ
docs/adr/          アーキテクチャ決定記録
docs/dev-log/      AI指揮ログ（層2）
```

## MVPスコープ

**入れる**
- 付箋の追加・移動・編集・削除
- WebSocket によるリアルタイム全員同期
- LWW 競合解決
- 楽観的 UI 更新（自分の操作は即反映、サーバ確定後に整合）
- 切断→再接続時の再同期

**捨てる（理由を語れることが設計力の証明）**
- 認証・ユーザー管理（URL を知っていれば入れる）
- 文字単位の同時編集（CRDT/OT）
- モバイル最適化・デザインの作り込み

## 型の契約（packages/shared/src/messages.ts）

実装前に必ず読むこと。この型を破る実装は層2の記録材料になる。

- `Note`: `{ id, text, x, y, version, updatedAt }`
- `BoardState`: `{ boardId, notes: Record<string, Note> }`
- `ClientCommand`: `note.create / move / edit / delete`（全コマンドに `opId`）
- `ServerEvent`: `board.snapshot / note.created / moved / edited / deleted / error`

## 設計上の重要な判断

- **note.id はクライアント生成**（ADR-0002）→ 楽観的更新と整合
- **opId の往復**（ADR-0002）→ 自分の操作か他人の操作かを判別する心臓部
- **状態は Record**（ADR-0003）→ O(1) 参照で同期ロジックと相性がよい
- **LWW では競合拒否しない**（ADR-0001）→ ErrorReason に version_conflict なし

## AIへの作業依頼ルール

1. `packages/shared/src/messages.ts` の型を必ず参照させる
2. 中核ロジック（WebSocket 同期・LWW・楽観的更新）は直列で実装する
3. 周辺（UIコンポーネント・テスト・型定義）は並行で走らせられる
4. AIが型を破った場合は修正し、その記録を `docs/dev-log/` に残す
