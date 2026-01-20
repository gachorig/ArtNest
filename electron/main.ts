import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import { initDb } from '../database/db';
import { galleryRepository, artworkRepository } from '../database/repositories';

// Initialize DB
initDb();

let mainWindow: BrowserWindow | null = null;

function createWindow() {
    // Use a nice modern default size
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 1024,
        minHeight: 768,
        backgroundColor: '#111827', // Match dark theme background
        show: false, // Don't show until ready-to-show to prevent white flash
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false,
            webSecurity: false // Allow loading local resources (file://)
        },
        autoHideMenuBar: true,
        titleBarStyle: 'hiddenInset', // polished look on mac, usually decent on win
    });

    const isDev = !app.isPackaged;

    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        // Open devtools in dev mode
        // mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    // Graceful showing
    mainWindow.once('ready-to-show', () => {
        mainWindow?.show();
    });
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers
ipcMain.handle('get-galleries', async () => {
    try {
        return galleryRepository.getGalleries();
    } catch (error) {
        console.error('Failed to get galleries:', error);
        return [];
    }
});

ipcMain.handle('create-gallery', async (_, { name, theme }) => {
    try {
        return galleryRepository.createGallery(name, theme);
    } catch (error) {
        console.error('Failed to create gallery:', error);
        throw error;
    }
});

ipcMain.handle('delete-gallery', async (_, id) => {
    try {
        galleryRepository.deleteGallery(id);
        return true;
    } catch (error) {
        console.error('Failed to delete gallery:', error);
        return false;
    }
});

ipcMain.handle('update-gallery', async (_, { id, name, theme }) => {
    try {
        galleryRepository.updateGallery(id, name, theme);
        return true;
    } catch (error) {
        console.error('Failed to update gallery:', error);
        return false;
    }
});

ipcMain.handle('get-app-info', async () => {
    return {
        version: app.getVersion(),
        userData: app.getPath('userData'),
    };
});

ipcMain.handle('select-folder', async () => {
    if (!mainWindow) return null;
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory'],
    });
    if (result.canceled) return null;
    return result.filePaths[0];
});

ipcMain.handle('select-file', async () => {
    if (!mainWindow) return null;
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [{ name: 'Images', extensions: ['jpg', 'png', 'jpeg', 'webp'] }]
    });
    if (result.canceled) return null;
    return result.filePaths[0];
});

// Artwork Handlers
import fs from 'fs';
import crypto from 'crypto';

ipcMain.handle('upload-artwork', async (_, { galleryId, filePath, title }) => {
    try {
        const artworksDir = path.join(app.getPath('userData'), 'artworks');
        if (!fs.existsSync(artworksDir)) {
            fs.mkdirSync(artworksDir, { recursive: true });
        }

        const ext = path.extname(filePath);
        const filename = `${crypto.randomUUID()}${ext}`;
        const destPath = path.join(artworksDir, filename);

        fs.copyFileSync(filePath, destPath);

        // Store relative path or absolute? 
        // Absolute is easier for local loading via file:// protocol
        // relative is cleaner for portability if userData moves
        // Let's store absolute for now, but in a real app might want relative to USER_DATA

        return artworkRepository.addArtwork(galleryId, title, destPath);
    } catch (error) {
        console.error('Failed to upload artwork:', error);
        throw error;
    }
});

ipcMain.handle('get-artworks', async (_, galleryId) => {
    try {
        return artworkRepository.getArtworksByGallery(galleryId);
    } catch (error) {
        console.error('Failed to get artworks:', error);
        return [];
    }
});

ipcMain.handle('delete-artwork', async (_, id) => {
    try {
        // In a real app we should also delete the file, but we'd need to fetch it first.
        // For now, just DB delete.
        artworkRepository.deleteArtwork(id);
        return true;
    } catch (error) {
        console.error('Failed to delete artwork:', error);
        return false;
    }
});

ipcMain.handle('save-gallery-layout', async (_, layouts) => {
    try {
        console.log('Main: Received save-gallery-layout with', layouts.length, 'items');
        artworkRepository.saveGalleryLayout(layouts);
        return true;
    } catch (error) {
        console.error('Failed to save gallery layout:', error);
        return false;
    }
});
