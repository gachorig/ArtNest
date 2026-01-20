import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Image as ImageIcon, Trash2, RotateCcw } from 'lucide-react';
import { Artwork } from './types/electron';

export default function GalleryView() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [galleryName, setGalleryName] = useState('');
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const canvasRef = useRef<HTMLDivElement>(null);

    // Interaction State
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    useEffect(() => {
        loadGallery();
        loadArtworks();
    }, [id]);

    const loadGallery = async () => {
        if (!id) return;
        const galleries = await (window as any).api.getGalleries();
        const gallery = galleries.find((g: any) => g.id === Number(id));
        if (gallery) setGalleryName(gallery.name);
    };

    const loadArtworks = async () => {
        if (!id) return;
        const loaded = await (window as any).api.getArtworks(Number(id));
        setArtworks(loaded);
    };

    const handleAddImage = async () => {
        if (!id) return;
        const filePath = await (window as any).api.selectFile();
        if (filePath) {
            // Add with default position (center of screen typically, or slightly offset)
            // We'll let the backend handle the initial DB insert, then UI updates defaults
            const newArtwork = await (window as any).api.uploadArtwork({
                galleryId: Number(id),
                filePath,
                title: 'New Artwork'
            });

            // Set initial reasonable default if DB defaults are 0
            const artworkWithDefaults = {
                ...newArtwork,
                x: 100 + (artworks.length * 20),
                y: 100 + (artworks.length * 20),
                scale: 1,
                rotation: 0
            };

            // Optimistic update
            const updated = [...artworks, artworkWithDefaults];
            setArtworks(updated);
            setSelectedId(newArtwork.id);

            // Save immediately to persist the non-zero defaults
            await (window as any).api.saveGalleryLayout([artworkWithDefaults]);
        }
    };

    const handleSave = async () => {
        console.log('Frontend: Saving artworks state:', artworks);
        const payload = artworks.map(a => ({
            id: a.id,
            x: a.x,
            y: a.y,
            rotation: a.rotation,
            scale: a.scale
        }));
        const success = await (window as any).api.saveGalleryLayout(payload);
        if (success) {
            console.log('Layout saved successfully');
            alert('Layout Saved!');
        } else {
            alert('Failed to save');
        }
    };

    const handleDelete = async () => {
        if (selectedId) {
            const confirmed = confirm('Are you sure you want to remove this artwork?');
            if (confirmed) {
                await (window as any).api.deleteArtwork(selectedId);
                setArtworks(prev => prev.filter(a => a.id !== selectedId));
                setSelectedId(null);
            }
        }
    };

    // --- Interaction Handlers ---

    const handleMouseDown = (e: React.MouseEvent, artworkId: number) => {
        e.stopPropagation();
        setSelectedId(artworkId);
        setIsDragging(true);

        const artwork = artworks.find(a => a.id === artworkId);
        if (artwork && canvasRef.current) {
            // Calculate offset relative to the artwork's current position
            const rect = canvasRef.current.getBoundingClientRect();
            // Mouse relative to canvas
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            setDragOffset({
                x: mouseX - artwork.x,
                y: mouseY - artwork.y
            });
        }
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (isDragging && selectedId && canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            setArtworks(prev => prev.map(a => {
                if (a.id === selectedId) {
                    // Calculate potential new position
                    let newX = mouseX - dragOffset.x;
                    let newY = mouseY - dragOffset.y;

                    // Constrain to canvas boundaries
                    // Assuming canvas is full screen minus header
                    const headerHeight = 64;
                    const maxX = rect.width - 50; // Keep at least 50px visible
                    const maxY = rect.height - 50;

                    // Simple constraints
                    newX = Math.max(-200, Math.min(newX, maxX)); // Allow some bleed but not total loss
                    newY = Math.max(-200, Math.min(newY, maxY));

                    return {
                        ...a,
                        x: newX,
                        y: newY
                    };
                }
                return a;
            }));
        }
    }, [isDragging, selectedId, dragOffset]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    // Global listeners for drag to work even if mouse leaves element
    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, handleMouseMove, handleMouseUp]);

    const handleWheel = (e: React.WheelEvent, artworkId: number) => {
        if (selectedId === artworkId) {
            e.stopPropagation();
            const scaleAmount = 0.001 * e.deltaY;
            setArtworks(prev => prev.map(a => {
                if (a.id === artworkId) {
                    const newScale = Math.max(0.1, Math.min(5, a.scale - scaleAmount));
                    return { ...a, scale: newScale };
                }
                return a;
            }));
        }
    };

    const handleRotate = (e: React.MouseEvent, artworkId: number) => {
        e.stopPropagation();
        // Simple rotation - 90 deg increments for now or just standard random?
        // Let's implement real rotation later or simple toggle 
        // For MVP instruction: "Visual handle" -> let's assume a button click rotates 45deg
        setArtworks(prev => prev.map(a => {
            if (a.id === artworkId) {
                return { ...a, rotation: (a.rotation + 45) % 360 };
            }
            return a;
        }));
    };

    // Keyboard Delete
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Delete' && selectedId) {
                handleDelete();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedId]);


    return (
        <div className="h-screen w-screen bg-neutral-950 overflow-hidden flex flex-col">

            {/* Top Bar */}
            <div className="h-16 border-b border-white/5 bg-neutral-900/50 backdrop-blur-md flex items-center justify-between px-6 z-50">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/')} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white">
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-xl font-light tracking-wide text-white">{galleryName}</h1>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={handleAddImage}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-sm font-medium transition-colors shadow-lg shadow-indigo-500/20"
                    >
                        <ImageIcon size={16} /> Add Image
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-sm font-medium transition-colors shadow-lg shadow-emerald-500/20"
                    >
                        <Save size={16} /> Save
                    </button>
                    {selectedId && (
                        <button
                            onClick={handleDelete}
                            className="p-2 text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                            title="Delete Selected"
                        >
                            <Trash2 size={20} />
                        </button>
                    )}
                </div>
            </div>

            {/* Canvas Area */}
            <div
                ref={canvasRef}
                className="flex-1 relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed"
                onMouseDown={() => setSelectedId(null)} // Deselect on bg click
            >
                {/* Artwork Renderer */}
                {artworks.map((artwork) => (
                    <motion.div
                        key={artwork.id}
                        onMouseDown={(e) => handleMouseDown(e as any, artwork.id)}
                        onWheel={(e) => handleWheel(e as any, artwork.id)}
                        style={{
                            position: 'absolute',
                            left: artwork.x,
                            top: artwork.y,
                            rotate: artwork.rotation,
                            scale: artwork.scale,
                            touchAction: 'none',
                        }}
                        className={`group cursor-move select-none ${selectedId === artwork.id ? 'z-50' : 'z-10'}`}
                        initial={false} // Don't animate initial placement to avoid jumping
                    >
                        {/* Artwork Image */}
                        <div className={`relative transition-shadow duration-200 ${selectedId === artwork.id ? 'shadow-[0_0_0_2px_#6366f1,0_20px_50px_-10px_rgba(0,0,0,0.5)]' : 'shadow-2xl'}`}>
                            {/* Visual Handle for Rotation (Visible on hover/select) */}
                            {selectedId === artwork.id && (
                                <div
                                    className="absolute -top-12 left-1/2 -translate-x-1/2 w-8 h-8 bg-white/10 hover:bg-white/20 backdrop-blur rounded-full flex items-center justify-center cursor-pointer text-white"
                                    onClick={(e) => handleRotate(e as any, artwork.id)}
                                >
                                    <RotateCcw size={14} />
                                </div>
                            )}

                            <img
                                src={`file://${artwork.image_path}`}
                                alt={artwork.title}
                                className="max-w-[300px] md:max-w-[400px] object-contain pointer-events-none rounded-sm bg-neutral-800"
                                draggable={false}
                            />
                        </div>
                    </motion.div>
                ))}

                {artworks.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="text-center text-white/20">
                            <ImageIcon size={48} className="mx-auto mb-4 opacity-50" />
                            <p className="text-2xl font-light">Gallery is empty</p>
                            <p className="text-sm mt-2">Click "Add Image" to start curating</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
