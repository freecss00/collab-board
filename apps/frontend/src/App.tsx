import { Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { StickyNote } from './components/StickyNote';
import { Background } from './components/Background';
import { Button } from './components/ui/button';
import { useBoard } from './hooks/useBoard';

function App() {
  const { notes, connected, createNote, moveNote, editNote, deleteNote, resizeNote } = useBoard();

  return (
    <div className="min-h-screen relative">
      <Background />

      <div className="sticky top-0 z-10 bg-white/30 backdrop-blur-md border-b border-white/20 px-6 py-3 shadow-sm flex items-center justify-between">
        <h1 className="text-gray-800 font-bold text-xl tracking-tight">Collab Board</h1>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${connected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
          {connected ? '接続中' : '切断中...'}
        </span>
      </div>

      <div className="relative w-full" style={{ minHeight: 'calc(100vh - 56px)' }}>
        <AnimatePresence mode="popLayout">
          {notes.map((note) => (
            <StickyNote
              key={note.id}
              id={note.id}
              text={note.text}
              color={note.color}
              x={note.x}
              y={note.y}
              width={note.width}
              height={note.height}
              onDelete={deleteNote}
              onEdit={editNote}
              onMove={moveNote}
              onResize={resizeNote}
            />
          ))}
          {notes.length === 0 && connected && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-gray-500 pt-20 font-medium">
              右下の + ボタンで付箋を追加してください
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="fixed bottom-8 right-8 z-20">
        <Button
          size="lg"
          disabled={!connected}
          className="h-16 w-16 rounded-full shadow-xl bg-gray-900 hover:bg-gray-800 text-white transition-transform hover:scale-110 active:scale-95 disabled:opacity-50"
          onClick={createNote}
        >
          <Plus className="h-8 w-8" />
        </Button>
      </motion.div>
    </div>
  );
}

export default App;
