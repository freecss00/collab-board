# ADR-0003: ボード状態は Record<id, Note> で保持する

- **日付**: 2026-06-25
- **ステータス**: 確定

## 背景

サーバ・クライアント双方でボードの付箋一覧を保持する。
配列（Note[]）か辞書（Record<string, Note>）かを決める必要がある。

## 決定

`Record<string, Note>`（id をキーとするオブジェクト）で保持する。

## 理由

move / edit / delete はすべて特定の id を対象とする操作。
配列では対象ノートを `find()` でO(n)探索する必要があるが、Record なら O(1) で参照できる。
WebSocket 経由でイベントが頻繁に届く同期ロジックでは、この差が実装の単純さに直結する。

snapshot（全件送信）は `Object.values()` で配列に変換すれば既存のレンダリングに渡せる。

## トレードオフ・限界

- 順序保証がない（表示順は別フィールドか z-index で管理する）
- JSON シリアライズ・デシリアライズのコストは配列と同等

## 影響範囲

- `packages/shared/src/messages.ts`: `BoardState.notes` の型
- `apps/backend`: インメモリ状態の型
- `apps/frontend`: ストアの型、`Object.values()` でレンダリング時に配列化
