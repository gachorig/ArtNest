"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.artworkRepository = exports.galleryRepository = void 0;
const db_1 = __importDefault(require("./db"));
exports.galleryRepository = {
    createGallery: (name, theme) => {
        const stmt = db_1.default.prepare('INSERT INTO galleries (name, theme) VALUES (?, ?)');
        const info = stmt.run(name, theme);
        const getStmt = db_1.default.prepare('SELECT * FROM galleries WHERE id = ?');
        return getStmt.get(info.lastInsertRowid);
    },
    getGalleries: () => {
        const stmt = db_1.default.prepare('SELECT * FROM galleries ORDER BY updated_at DESC');
        return stmt.all();
    },
    deleteGallery: (id) => {
        const stmt = db_1.default.prepare('DELETE FROM galleries WHERE id = ?');
        stmt.run(id);
    },
    updateGallery: (id, name, theme) => {
        const stmt = db_1.default.prepare('UPDATE galleries SET name = ?, theme = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run(name, theme, id);
    }
};
exports.artworkRepository = {
    addArtwork: (galleryId, title, imagePath) => {
        const stmt = db_1.default.prepare('INSERT INTO artworks (gallery_id, title, image_path) VALUES (?, ?, ?)');
        const info = stmt.run(galleryId, title, imagePath);
        const getStmt = db_1.default.prepare('SELECT * FROM artworks WHERE id = ?');
        return getStmt.get(info.lastInsertRowid);
    },
    getArtworksByGallery: (galleryId) => {
        const stmt = db_1.default.prepare('SELECT * FROM artworks WHERE gallery_id = ? ORDER BY created_at DESC');
        return stmt.all(galleryId);
    },
    deleteArtwork: (id) => {
        const stmt = db_1.default.prepare('DELETE FROM artworks WHERE id = ?');
        stmt.run(id);
    }
};
