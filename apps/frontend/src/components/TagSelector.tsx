import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';

interface TagSelectorProps {
  selectedTags: string[];
  availableTags: string[];
  onTagsChange: (tags: string[]) => void;
  onNewTag: (tag: string) => void;
}

export function TagSelector({ selectedTags, availableTags, onTagsChange, onNewTag }: TagSelectorProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTag, setNewTag] = useState('');

  const handleAddTag = () => {
    if (newTag.trim() && !availableTags.includes(newTag.trim())) {
      onNewTag(newTag.trim());
    }
    if (newTag.trim() && !selectedTags.includes(newTag.trim())) {
      onTagsChange([...selectedTags, newTag.trim()]);
    }
    setNewTag('');
    setIsAdding(false);
  };

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onTagsChange(selectedTags.filter(t => t !== tag));
    } else {
      onTagsChange([...selectedTags, tag]);
    }
  };

  return (
    <div className="flex flex-wrap gap-1 items-center">
      {selectedTags.map((tag) => (
        <Badge key={tag} variant="secondary" className="gap-1">
          {tag}
          <X
            className="h-3 w-3 cursor-pointer hover:text-destructive"
            onClick={() => toggleTag(tag)}
          />
        </Badge>
      ))}
      
      {!isAdding && (
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2"
          onClick={() => setIsAdding(true)}
        >
          <Plus className="h-3 w-3" />
        </Button>
      )}

      {isAdding && (
        <div className="flex gap-1 items-center">
          <Input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddTag();
              if (e.key === 'Escape') {
                setIsAdding(false);
                setNewTag('');
              }
            }}
            placeholder="タグ名"
            className="h-6 w-24 px-2"
            autoFocus
          />
          <Button
            variant="ghost"
            size="sm"
            className="h-6 px-2"
            onClick={handleAddTag}
          >
            追加
          </Button>
        </div>
      )}

      {availableTags.filter(t => !selectedTags.includes(t)).length > 0 && (
        <div className="flex flex-wrap gap-1 ml-2">
          {availableTags
            .filter(t => !selectedTags.includes(t))
            .map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="cursor-pointer hover:bg-secondary"
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </Badge>
            ))}
        </div>
      )}
    </div>
  );
}
