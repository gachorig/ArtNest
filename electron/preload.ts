import { contextBridge, ipcRenderer } from 'electron';


contextBridge.exposeInMainWorld('api', {
    getGalleries: () => ipcRenderer.invoke('get-galleries'),
    createGallery: (data: { name: string; theme: string }) => ipcRenderer.invoke('create-gallery', data),
    deleteGallery: (id: number) => ipcRenderer.invoke('delete-gallery', id),
    updateGallery: (data: { id: number; name: string; theme: string }) => ipcRenderer.invoke('update-gallery', data),
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    getAppInfo: () => ipcRenderer.invoke('get-app-info'),

    // Artwork
    uploadArtwork: (data: { galleryId: number; filePath: string; title: string }) => ipcRenderer.invoke('upload-artwork', data),
    getArtworks: (galleryId: number) => ipcRenderer.invoke('get-artworks', galleryId),
    deleteArtwork: (id: number) => ipcRenderer.invoke('delete-artwork', id),
    saveGalleryLayout: (layouts: any[]) => ipcRenderer.invoke('save-gallery-layout', layouts),
    selectFile: () => ipcRenderer.invoke('select-file'),
});
