import { useState } from 'react';
import { Plus, Filter, Calendar, Tag, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { StickyNote } from './components/StickyNote';
import { Background } from './components/Background';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { useStickyNotes } from './hooks/useStickyNotes';
import type { Note } from './types';

type ViewMode = 'date' | 'tag' | 'favorite' | 'free';

function App() {
  const {
    notes,
    availableTags,
    addNote,
    deleteNote,
    updateNote,
    updateNotePosition,
    updateNoteSize,
    updateNoteTags,
    toggleFavorite,
    addNewTag,
  } = useStickyNotes();

  const [selectedFilterTags, setSelectedFilterTags] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('free');

  const toggleFilterTag = (tag: string) => {
    if (selectedFilterTags.includes(tag)) {
      setSelectedFilterTags(selectedFilterTags.filter(t => t !== tag));
    } else {
      setSelectedFilterTags([...selectedFilterTags, tag]);
    }
  };

  const filteredNotes = selectedFilterTags.length > 0
    ? notes.filter(note =>
      selectedFilterTags.some(tag => note.tags.includes(tag))
    )
    : notes;

  // ビューモードに応じてメモを処理
  let displayNotes = filteredNotes;
  let groupedByTag: { [tag: string]: Note[] } = {};
  let groupedByDate: { [date: string]: Note[] } = {};

  const getDateCategory = (timestamp: number) => {
    const now = new Date();
    const date = new Date(timestamp);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    if (date >= today) {
      return '今日';
    } else if (date >= yesterday) {
      return '昨日';
    } else if (date >= weekAgo) {
      return '今週';
    } else if (date >= monthAgo) {
      return '今月';
    } else {
      return '過去';
    }
  };

  if (viewMode === 'date') {
    // 日付順にグループ化
    filteredNotes.forEach(note => {
      const category = getDateCategory(note.createdAt);
      if (!groupedByDate[category]) {
        groupedByDate[category] = [];
      }
      groupedByDate[category].push(note);
    });
    // 各カテゴリー内で新しい順にソート
    Object.keys(groupedByDate).forEach(category => {
      groupedByDate[category].sort((a, b) => b.createdAt - a.createdAt);
    });
  } else if (viewMode === 'favorite') {
    // お気に入りのみ表示
    displayNotes = filteredNotes.filter(note => note.isFavorite);
  } else if (viewMode === 'tag') {
    // タグごとにグループ化
    filteredNotes.forEach(note => {
      if (note.tags.length === 0) {
        if (!groupedByTag['未分類']) {
          groupedByTag['未分類'] = [];
        }
        groupedByTag['未分類'].push(note);
      } else {
        note.tags.forEach(tag => {
          if (!groupedByTag[tag]) {
            groupedByTag[tag] = [];
          }
          groupedByTag[tag].push(note);
        });
      }
    });
  } else if (viewMode === 'free') {
    // 自由配置モード - フィルタリングされたメモをそのまま表示
    displayNotes = filteredNotes;
  }

  // 日付カテゴリーの表示順序
  const dateOrder = ['今日', '昨日', '今週', '今月', '過去'];

  return (
    <div className="min-h-screen relative">
      <Background />

      <div className="sticky top-0 z-10 bg-white/30 backdrop-blur-md border-b border-white/20 p-4 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-center mb-4 text-gray-800 font-bold text-2xl tracking-tight">
            Sticky Note App
          </h1>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-gray-700" />
            <span className="text-sm text-gray-700 font-medium">フィルター:</span>
            {availableTags.map((tag) => (
              <Badge
                key={tag}
                variant={selectedFilterTags.includes(tag) ? 'default' : 'outline'}
                className={`cursor-pointer transition-all ${selectedFilterTags.includes(tag) ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white/50 hover:bg-white/80'}`}
                onClick={() => toggleFilterTag(tag)}
              >
                {tag}
              </Badge>
            ))}
            {selectedFilterTags.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedFilterTags([])}
                className="h-6 text-gray-600 hover:text-gray-900 hover:bg-white/20"
              >
                クリア
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 mt-2">
            <Calendar className="h-4 w-4 text-gray-700" />
            <span className="text-sm text-gray-700 font-medium">表示モード:</span>
            <div className="flex bg-gray-100/50 p-1 rounded-lg backdrop-blur-sm">
              <Button
                variant={viewMode === 'free' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('free')}
                className={`h-7 text-xs ${viewMode === 'free' ? 'bg-white shadow-sm' : ''}`}
              >
                自由配置
              </Button>
              <Button
                variant={viewMode === 'date' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('date')}
                className={`h-7 text-xs ${viewMode === 'date' ? 'bg-white shadow-sm' : ''}`}
              >
                日付順
              </Button>
              <Button
                variant={viewMode === 'tag' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('tag')}
                className={`h-7 text-xs ${viewMode === 'tag' ? 'bg-white shadow-sm' : ''}`}
              >
                タグ分類
              </Button>
              <Button
                variant={viewMode === 'favorite' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('favorite')}
                className={`h-7 text-xs ${viewMode === 'favorite' ? 'bg-white shadow-sm' : ''}`}
              >
                お気に入り
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="relative w-full" style={{ minHeight: 'calc(100vh - 100px)', paddingBottom: '80px' }}>
        <AnimatePresence mode="popLayout">
          {viewMode === 'free' ? (
            // 自由配置表示
            <>
              {displayNotes.map((note) => (
                <StickyNote
                  key={note.id}
                  id={note.id}
                  content={note.content}
                  color={note.color}
                  position={note.position}
                  size={note.size}
                  tags={note.tags}
                  isFavorite={note.isFavorite}
                  availableTags={availableTags}
                  onDelete={deleteNote}
                  onUpdate={updateNote}
                  onPositionChange={updateNotePosition}
                  onSizeChange={updateNoteSize}
                  onTagsChange={updateNoteTags}
                  onNewTag={addNewTag}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
              {displayNotes.length === 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-gray-500 pt-20 font-medium"
                >
                  メモがありません。右下の + ボタンで追加してください。
                </motion.p>
              )}
            </>
          ) : viewMode === 'date' ? (
            // 日付分類表示
            <div className="p-8 max-w-7xl mx-auto">
              {dateOrder.map(category => {
                const categoryNotes = groupedByDate[category];
                if (!categoryNotes || categoryNotes.length === 0) return null;

                return (
                  <motion.div
                    key={category}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                  >
                    <h2 className="mb-4 text-gray-800 font-bold text-xl flex items-center gap-2 border-b border-gray-200 pb-2">
                      <Calendar className="h-5 w-5 text-gray-500" />
                      {category}
                      <Badge variant="secondary" className="bg-gray-200 text-gray-700">{categoryNotes.length}</Badge>
                    </h2>
                    <div className="flex flex-wrap gap-6">
                      {categoryNotes.map((note, index) => (
                        <div key={note.id} className="relative w-[280px] h-[280px]">
                          <StickyNote
                            id={note.id}
                            content={note.content}
                            color={note.color}
                            position={{ x: 0, y: 0 }}
                            size={{ width: 280, height: 280 }}
                            tags={note.tags}
                            isFavorite={note.isFavorite}
                            availableTags={availableTags}
                            onDelete={deleteNote}
                            onUpdate={updateNote}
                            onPositionChange={() => { }} // Disable moving in list view
                            onSizeChange={() => { }} // Disable resizing in list view
                            onTagsChange={updateNoteTags}
                            onNewTag={addNewTag}
                            onToggleFavorite={toggleFavorite}
                          />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
              {Object.keys(groupedByDate).length === 0 && (
                <p className="text-center text-gray-500">メモがありません</p>
              )}
            </div>
          ) : viewMode === 'tag' ? (
            // タグ分類表示
            <div className="p-8 max-w-7xl mx-auto">
              {Object.entries(groupedByTag).map(([tag, tagNotes]) => (
                <motion.div
                  key={tag}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-12"
                >
                  <h2 className="mb-4 text-gray-800 font-bold text-xl flex items-center gap-2 border-b border-gray-200 pb-2">
                    <Tag className="h-5 w-5 text-gray-500" />
                    {tag}
                    <Badge variant="secondary" className="bg-gray-200 text-gray-700">{tagNotes.length}</Badge>
                  </h2>
                  <div className="flex flex-wrap gap-6">
                    {tagNotes.map((note, index) => (
                      <div key={note.id} className="relative w-[280px] h-[280px]">
                        <StickyNote
                          id={note.id}
                          content={note.content}
                          color={note.color}
                          position={{ x: 0, y: 0 }}
                          size={{ width: 280, height: 280 }}
                          tags={note.tags}
                          isFavorite={note.isFavorite}
                          availableTags={availableTags}
                          onDelete={deleteNote}
                          onUpdate={updateNote}
                          onPositionChange={() => { }}
                          onSizeChange={() => { }}
                          onTagsChange={updateNoteTags}
                          onNewTag={addNewTag}
                          onToggleFavorite={toggleFavorite}
                        />
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
              {Object.keys(groupedByTag).length === 0 && (
                <p className="text-center text-gray-500">メモがありません</p>
              )}
            </div>
          ) : (
            // 通常表示（お気に入り）
            <div className="p-8 max-w-7xl mx-auto flex flex-wrap gap-6">
              {displayNotes.map((note) => (
                <div key={note.id} className="relative w-[280px] h-[280px]">
                  <StickyNote
                    id={note.id}
                    content={note.content}
                    color={note.color}
                    position={{ x: 0, y: 0 }}
                    size={{ width: 280, height: 280 }}
                    tags={note.tags}
                    isFavorite={note.isFavorite}
                    availableTags={availableTags}
                    onDelete={deleteNote}
                    onUpdate={updateNote}
                    onPositionChange={() => { }}
                    onSizeChange={() => { }}
                    onTagsChange={updateNoteTags}
                    onNewTag={addNewTag}
                    onToggleFavorite={toggleFavorite}
                  />
                </div>
              ))}
              {displayNotes.length === 0 && (
                <p className="text-center text-gray-500 pt-20 w-full">
                  {viewMode === 'favorite' ? 'お気に入りのメモがありません' : 'メモがありません'}
                </p>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-8 right-8 z-20"
      >
        <Button
          size="lg"
          className="h-16 w-16 rounded-full shadow-xl bg-gray-900 hover:bg-gray-800 text-white transition-transform hover:scale-110 active:scale-95"
          onClick={addNote}
        >
          <Plus className="h-8 w-8" />
        </Button>
      </motion.div>
    </div>
  );
}

export default App;