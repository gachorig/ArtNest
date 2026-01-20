import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { Artwork } from './types/electron';

export default function PresentationView() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [direction, setDirection] = useState(0); // -1 for left, 1 for right

    useEffect(() => {
        if (id) {
            loadArtworks(parseInt(id));
        }
    }, [id]);

    const loadArtworks = async (galleryId: number) => {
        const data = await window.api.getArtworks(galleryId);
        setArtworks(data);
    };

    const handleNext = useCallback(() => {
        setDirection(1);
        setCurrentIndex((prev) => (prev + 1) % artworks.length);
    }, [artworks.length]);

    const handlePrev = useCallback(() => {
        setDirection(-1);
        setCurrentIndex((prev) => (prev - 1 + artworks.length) % artworks.length);
    }, [artworks.length]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') handleNext();
            if (e.key === 'ArrowLeft') handlePrev();
            if (e.key === 'Escape') navigate(-1);
            if (e.key === ' ') setIsPlaying(prev => !prev);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleNext, handlePrev, navigate]);

    // Auto-play
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isPlaying) {
            interval = setInterval(handleNext, 5000);
        }
        return () => clearInterval(interval);
    }, [isPlaying, handleNext]);

    if (artworks.length === 0) return <div className="h-screen bg-black text-white flex items-center justify-center">Loading...</div>;

    const currentArtwork = artworks[currentIndex];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-[100] flex items-center justify-center overflow-hidden"
        >
            {/* Controls Overlay (Opacity on hover) */}
            <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500 z-50">
                <button
                    onClick={() => navigate(-1)}
                    className="absolute top-8 right-8 p-3 bg-black/40 backdrop-blur-md rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-all"
                >
                    <X size={24} />
                </button>

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 bg-black/40 backdrop-blur-md px-6 py-3 rounded-full">
                    <button onClick={handlePrev} className="text-white/70 hover:text-white"><ChevronLeft size={24} /></button>
                    <button onClick={() => setIsPlaying(!isPlaying)} className="text-white/70 hover:text-white min-w-[24px]">
                        {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                    </button>
                    <button onClick={handleNext} className="text-white/70 hover:text-white"><ChevronRight size={24} /></button>
                </div>
            </div>

            {/* Slideshow */}
            <AnimatePresence initial={false} custom={direction}>
                <motion.div
                    key={currentIndex}
                    custom={direction}
                    initial={{ x: direction > 0 ? 1000 : -1000, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: direction > 0 ? -1000 : 1000, opacity: 0 }}
                    transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
                    className="absolute inset-0 flex items-center justify-center p-12"
                >
                    <div className="relative max-w-full max-h-full flex flex-col items-center">
                        <img
                            src={`file://${currentArtwork.image_path}`}
                            alt={currentArtwork.title}
                            className="max-h-[85vh] max-w-[90vw] object-contain shadow-2xl rounded-sm"
                        />
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="mt-6 text-center"
                        >
                            <h2 className="text-2xl font-light text-white tracking-wider">{currentArtwork.title}</h2>
                            <p className="text-white/50 text-sm mt-1">{currentIndex + 1} of {artworks.length}</p>
                        </motion.div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </motion.div>
    );
}
