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

export interface IElectronAPI {
    getGalleries: () => Promise<Gallery[]>;
    createGallery: (data: { name: string; theme: string }) => Promise<Gallery>;
    deleteGallery: (id: number) => Promise<boolean>;
    updateGallery: (data: { id: number; name: string; theme: string }) => Promise<boolean>;
    selectFolder: () => Promise<string | null>;
    getAppInfo: () => Promise<{ version: string; userData: string }>;

    // Artwork
    uploadArtwork: (data: { galleryId: number; filePath: string; title: string }) => Promise<Artwork>;
    getArtworks: (galleryId: number) => Promise<Artwork[]>;
    deleteArtwork: (id: number) => Promise<boolean>;
    saveGalleryLayout: (layouts: { id: number; x: number; y: number; rotation: number; scale: number }[]) => Promise<boolean>;
    selectFile: () => Promise<string | null>;
}

declare global {
    interface Window {
        api: IElectronAPI;
    }
}
