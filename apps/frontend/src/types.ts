export interface Note {
    id: string;
    content: string;
    color: string;
    position: { x: number; y: number };
    size: { width: number; height: number };
    tags: string[];
    createdAt: number;
    isFavorite: boolean;
}
