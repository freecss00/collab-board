import { useState, useRef, useEffect } from 'react';
import { X, Edit2, Check, Star } from 'lucide-react';
import { Resizable } from 're-resizable';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { TagSelector } from './TagSelector';

interface StickyNoteProps {
  id: string;
  content: string;
  color: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  tags: string[];
  isFavorite: boolean;
  availableTags: string[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, content: string) => void;
  onPositionChange: (id: string, position: { x: number; y: number }) => void;
  onSizeChange: (id: string, size: { width: number; height: number }) => void;
  onTagsChange: (id: string, tags: string[]) => void;
  onNewTag: (tag: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function StickyNote({
  id,
  content,
  color,
  position,
  size,
  tags,
  isFavorite,
  availableTags,
  onDelete,
  onUpdate,
  onPositionChange,
  onSizeChange,
  onTagsChange,
  onNewTag,
  onToggleFavorite
}: StickyNoteProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(content);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const noteRef = useRef<HTMLDivElement>(null);

  const handleSave = () => {
    onUpdate(id, editContent);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditContent(content);
    setIsEditing(false);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.drag-handle')) {
      e.preventDefault();
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      onPositionChange(id, {
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  return (
    <Resizable
      size={{ width: size.width, height: size.height }}
      onResizeStop={(e, direction, ref, d) => {
        onSizeChange(id, {
          width: size.width + d.width,
          height: size.height + d.height,
        });
      }}
      minWidth={200}
      minHeight={200}
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        pointerEvents: 'none', // Allow clicks to pass through the resizable container wrapper
      }}
    >
      <motion.div
        ref={noteRef}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        whileHover={{ scale: 1.02 }}
        whileDrag={{ scale: 1.05, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`relative w-full h-full backdrop-blur-md bg-opacity-80 border border-white/20 shadow-lg rounded-xl overflow-hidden pointer-events-auto ${color} ${isDragging ? 'cursor-grabbing z-50' : 'z-0'
          }`}
        onMouseDown={handleMouseDown}
        style={{
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06), inset 0 1px 0 0 rgba(255, 255, 255, 0.3)',
        }}
      >
        <div className="drag-handle cursor-grab active:cursor-grabbing p-4 pb-2 flex items-center justify-between bg-white/10 border-b border-white/10">
          <div className="flex-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 hover:bg-black/10 rounded-full"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(id);
              }}
            >
              <Star className={`h-4 w-4 ${isFavorite ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'}`} />
            </Button>
          </div>
          <div className="flex gap-1">
            {!isEditing && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 hover:bg-black/10 rounded-full"
                onClick={() => setIsEditing(true)}
              >
                <Edit2 className="h-3 w-3 text-gray-600" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 hover:bg-black/10 rounded-full"
              onClick={() => onDelete(id)}
            >
              <X className="h-3 w-3 text-gray-600" />
            </Button>
          </div>
        </div>

        <div className="h-full px-4 pb-4 flex flex-col gap-2" style={{ height: 'calc(100% - 48px)' }}>
          <div className="flex-shrink-0 pt-2">
            <TagSelector
              selectedTags={tags}
              availableTags={availableTags}
              onTagsChange={(newTags) => onTagsChange(id, newTags)}
              onNewTag={onNewTag}
            />
          </div>

          <div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
            {isEditing ? (
              <div className="flex flex-col h-full gap-2">
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="flex-1 resize-none bg-white/20 border-none shadow-inner focus-visible:ring-0 p-2 rounded-md placeholder:text-gray-500"
                  placeholder="メモを入力..."
                  autoFocus
                />
                <div className="flex gap-2 justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCancel}
                    className="h-7 bg-white/50 hover:bg-white/70 border-none"
                  >
                    キャンセル
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    className="h-7 bg-gray-900 text-white hover:bg-gray-800"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    保存
                  </Button>
                </div>
              </div>
            ) : (
              <p
                className="whitespace-pre-wrap break-words cursor-text hover:bg-black/5 p-2 rounded transition-colors text-gray-800 font-medium leading-relaxed"
                onClick={() => setIsEditing(true)}
              >
                {content || <span className="text-gray-400 italic">ここをクリックして編集</span>}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </Resizable>
  );
}