import { useEffect, useRef, useState } from 'react';
import { X, Edit2, Check } from 'lucide-react';
import { Resizable } from 're-resizable';
import { motion } from 'framer-motion';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';

interface StickyNoteProps {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onResize: (id: string, width: number, height: number) => void;
}

export function StickyNote({ id, text, color, x, y, width, height, onDelete, onEdit, onMove, onResize }: StickyNoteProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(text);
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  // draft を text と同期（他ユーザーの編集を反映）
  useEffect(() => {
    if (!isEditing) setDraft(text);
  }, [text, isEditing]);

  const handleSave = () => {
    onEdit(id, draft);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDraft(text);
    setIsEditing(false);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.drag-handle')) {
      e.preventDefault();
      setIsDragging(true);
      dragOffset.current = { x: e.clientX - x, y: e.clientY - y };
    }
  };

  useEffect(() => {
    if (!isDragging) return;
    const onMove_ = (e: MouseEvent) => onMove(id, e.clientX - dragOffset.current.x, e.clientY - dragOffset.current.y);
    const onUp = () => setIsDragging(false);
    window.addEventListener('mousemove', onMove_);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove_);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isDragging, id, onMove]);

  return (
    <Resizable
      size={{ width, height }}
      onResizeStop={(_, __, ___, d) => onResize(id, width + d.width, height + d.height)}
      minWidth={200}
      minHeight={150}
      style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none' }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className={`relative w-full h-full backdrop-blur-md bg-opacity-80 border border-white/20 shadow-lg rounded-xl overflow-hidden pointer-events-auto ${color} ${isDragging ? 'cursor-grabbing z-50' : 'z-0'}`}
        onMouseDown={handleMouseDown}
        style={{ boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), inset 0 1px 0 0 rgba(255,255,255,0.3)' }}
      >
        <div className="drag-handle cursor-grab active:cursor-grabbing p-3 flex items-center justify-end bg-white/10 border-b border-white/10 gap-1">
          {!isEditing && (
            <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-black/10 rounded-full" onClick={() => setIsEditing(true)}>
              <Edit2 className="h-3 w-3 text-gray-600" />
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-black/10 rounded-full" onClick={() => onDelete(id)}>
            <X className="h-3 w-3 text-gray-600" />
          </Button>
        </div>

        <div className="px-4 pb-4 flex flex-col gap-2" style={{ height: 'calc(100% - 44px)' }}>
          {isEditing ? (
            <div className="flex flex-col h-full gap-2 pt-2">
              <Textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="flex-1 resize-none bg-white/20 border-none shadow-inner focus-visible:ring-0 p-2 rounded-md placeholder:text-gray-500"
                placeholder="メモを入力..."
                autoFocus
              />
              <div className="flex gap-2 justify-end">
                <Button size="sm" variant="outline" onClick={handleCancel} className="h-7 bg-white/50 hover:bg-white/70 border-none">
                  キャンセル
                </Button>
                <Button size="sm" onClick={handleSave} className="h-7 bg-gray-900 text-white hover:bg-gray-800">
                  <Check className="h-3 w-3 mr-1" />保存
                </Button>
              </div>
            </div>
          ) : (
            <p
              className="whitespace-pre-wrap break-words cursor-text hover:bg-black/5 p-2 rounded transition-colors text-gray-800 font-medium leading-relaxed pt-2"
              onClick={() => setIsEditing(true)}
            >
              {text || <span className="text-gray-400 italic">ここをクリックして編集</span>}
            </p>
          )}
        </div>
      </motion.div>
    </Resizable>
  );
}
