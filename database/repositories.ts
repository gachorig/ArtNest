import db from './db';

export interface Gallery {
    id: number;
    name: string;
    theme: string;
    created_at: string;
    updated_at: string;
}


export interface Artwork {
    id: number;
    gallery_id: number;
    title: string;
    image_path: string;
    created_at: string;
    x: number;
    y: number;
    rotation: number;
    scale: number;
}

export const galleryRepository = {
    createGallery: (name: string, theme: string): Gallery => {
        const stmt = db.prepare('INSERT INTO galleries (name, theme) VALUES (?, ?)');
        const info = stmt.run(name, theme);
        const getStmt = db.prepare('SELECT * FROM galleries WHERE id = ?');
        return getStmt.get(info.lastInsertRowid) as Gallery;
    },

    getGalleries: (): Gallery[] => {
        const stmt = db.prepare('SELECT * FROM galleries ORDER BY updated_at DESC');
        return stmt.all() as Gallery[];
    },

    deleteGallery: (id: number): void => {
        const stmt = db.prepare('DELETE FROM galleries WHERE id = ?');
        stmt.run(id);
    },

    updateGallery: (id: number, name: string, theme: string): void => {
        const stmt = db.prepare('UPDATE galleries SET name = ?, theme = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run(name, theme, id);
    }
};

export const artworkRepository = {
    addArtwork: (galleryId: number, title: string, imagePath: string): Artwork => {
        // Default position: center-ish (will be refined in UI)
        const stmt = db.prepare('INSERT INTO artworks (gallery_id, title, image_path, x, y, rotation, scale) VALUES (?, ?, ?, 0, 0, 0, 1)');
        const info = stmt.run(galleryId, title, imagePath);
        const getStmt = db.prepare('SELECT * FROM artworks WHERE id = ?');
        return getStmt.get(info.lastInsertRowid) as Artwork;
    },

    getArtworksByGallery: (galleryId: number): Artwork[] => {
        const stmt = db.prepare('SELECT * FROM artworks WHERE gallery_id = ? ORDER BY created_at DESC');
        return stmt.all(galleryId) as Artwork[];
    },

    deleteArtwork: (id: number): void => {
        const stmt = db.prepare('DELETE FROM artworks WHERE id = ?');
        stmt.run(id);
    },

    saveGalleryLayout: (layouts: { id: number, x: number, y: number, rotation: number, scale: number }[]) => {
        console.log('Repo: Saving layout for', layouts.length, 'items');
        layouts.forEach(l => console.log(`Item ${l.id}: x=${l.x}, y=${l.y}`));

        const updateStmt = db.prepare('UPDATE artworks SET x = ?, y = ?, rotation = ?, scale = ? WHERE id = ?');
        const transaction = db.transaction((items) => {
            for (const item of items) {
                updateStmt.run(item.x, item.y, item.rotation, item.scale, item.id);
            }
        });
        transaction(layouts);
        console.log('Repo: Transaction complete');
    }
};
