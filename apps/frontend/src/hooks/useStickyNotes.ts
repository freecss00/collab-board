import { useState, useEffect } from 'react';
import type { Note } from '../types';

const COLORS = [
    'bg-yellow-200',
    'bg-pink-200',
    'bg-blue-200',
    'bg-green-200',
    'bg-purple-200',
    'bg-orange-200',
];

export function useStickyNotes() {
    const [notes, setNotes] = useState<Note[]>(() => {
        const savedNotes = localStorage.getItem('sticky-notes-data');
        if (savedNotes) {
            try {
                return JSON.parse(savedNotes);
            } catch (e) {
                console.error('Failed to parse notes from local storage', e);
            }
        }
        return [
            {
                id: '1',
                content: 'メモアプリへようこそ！\n\n編集ボタンをクリックして内容を変更できます。\n\nドラッグハンドル（左上の十字アイコン）でメモを移動できます。',
                color: 'bg-yellow-200',
                position: { x: 100, y: 150 },
                size: { width: 280, height: 280 },
                tags: ['チュートリアル'],
                createdAt: Date.now(),
                isFavorite: false,
            },
            {
                id: '2',
                content: '新しいメモを追加するには、右下の「+」ボタンをクリック！\n\n右下の角をドラッグしてサイズ変更もできます。',
                color: 'bg-pink-200',
                position: { x: 420, y: 150 },
                size: { width: 280, height: 280 },
                tags: ['チュートリアル', '機能'],
                createdAt: Date.now(),
                isFavorite: false,
            },
        ];
    });

    const [availableTags, setAvailableTags] = useState<string[]>(() => {
        const savedTags = localStorage.getItem('sticky-notes-tags');
        if (savedTags) {
            try {
                return JSON.parse(savedTags);
            } catch (e) {
                console.error('Failed to parse tags from local storage', e);
            }
        }
        return ['チュートリアル', '機能', '仕事', '個人'];
    });

    // Save to local storage whenever notes change
    useEffect(() => {
        localStorage.setItem('sticky-notes-data', JSON.stringify(notes));
    }, [notes]);

    // Save to local storage whenever tags change
    useEffect(() => {
        localStorage.setItem('sticky-notes-tags', JSON.stringify(availableTags));
    }, [availableTags]);

    const addNote = () => {
        const newNote: Note = {
            id: Date.now().toString(),
            content: '',
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            position: { x: Math.random() * 300 + 100, y: Math.random() * 200 + 150 },
            size: { width: 280, height: 280 },
            tags: [],
            createdAt: Date.now(),
            isFavorite: false,
        };
        setNotes([...notes, newNote]);
    };

    const deleteNote = (id: string) => {
        setNotes(notes.filter((note) => note.id !== id));
    };

    const updateNote = (id: string, content: string) => {
        setNotes(
            notes.map((note) =>
                note.id === id ? { ...note, content } : note
            )
        );
    };

    const updateNotePosition = (id: string, position: { x: number; y: number }) => {
        setNotes(
            notes.map((note) =>
                note.id === id ? { ...note, position } : note
            )
        );
    };

    const updateNoteSize = (id: string, size: { width: number; height: number }) => {
        setNotes(
            notes.map((note) =>
                note.id === id ? { ...note, size } : note
            )
        );
    };

    const updateNoteTags = (id: string, tags: string[]) => {
        setNotes(
            notes.map((note) =>
                note.id === id ? { ...note, tags } : note
            )
        );
    };

    const toggleFavorite = (id: string) => {
        setNotes(
            notes.map((note) =>
                note.id === id ? { ...note, isFavorite: !note.isFavorite } : note
            )
        );
    };

    const addNewTag = (tag: string) => {
        if (!availableTags.includes(tag)) {
            setAvailableTags([...availableTags, tag]);
        }
    };

    return {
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
    };
}
