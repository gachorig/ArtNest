import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Trash2, Calendar, Palette, Settings } from 'lucide-react';

interface Gallery {
    id: number;
    name: string;
    theme: string;
    updated_at: string;
}

// Animation variants
const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.05 }
    }
};

const item = {
    hidden: { y: 20, opacity: 0 },
    show: {
        y: 0,
        opacity: 1,
        transition: { type: "spring", stiffness: 300, damping: 24 }
    }
};

export default function GalleryHub() {
    const [galleries, setGalleries] = useState<Gallery[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        loadGalleries();
    }, []);

    const loadGalleries = async () => {
        try {
            const data = await (window as any).api.getGalleries();
            setGalleries(data);
        } catch (error) {
            console.error("Failed to load galleries", error);
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        e.preventDefault();

        // Custom confirmation UI could be better, but native is safe for now
        if (confirm('Are you sure you want to delete this gallery?')) {
            await (window as any).api.deleteGallery(id);
            loadGalleries();
        }
    };

    return (
        <div className="h-full w-full p-8 md:p-12 overflow-y-auto bg-background text-foreground scrollbar-hide">
            <div className="max-w-7xl mx-auto space-y-12">
                {/* Header */}
                <header className="flex items-end justify-between border-b border-border/40 pb-6">
                    <div>
                        <motion.h1
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-4xl font-bold tracking-tight text-primary-foreground"
                        >
                            Gallery Hub
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-muted-foreground mt-2"
                        >
                            Manage your virtual art spaces
                        </motion.p>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex gap-4"
                    >
                        <button
                            onClick={() => {
                                console.log('Navigating to settings');
                                navigate('/settings');
                            }}
                            className="p-3 rounded-full hover:bg-secondary/80 text-muted-foreground hover:text-primary-foreground transition-colors"
                            aria-label="Settings"
                        >
                            <Settings size={24} />
                        </button>
                        <Link
                            to="/create"
                            className="flex items-center gap-2 px-6 py-3 rounded-full bg-accent text-accent-foreground font-medium hover:bg-accent/90 transition-all shadow-lg hover:shadow-accent/25 hover:-translate-y-0.5"
                        >
                            <Plus size={20} />
                            <span>Create Gallery</span>
                        </Link>
                    </motion.div>
                </header>

                {/* Grid */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                >
                    <AnimatePresence mode="popLayout">
                        {galleries.map((gallery) => (
                            <motion.div
                                key={gallery.id}
                                variants={item}
                                layoutId={`card-${gallery.id}`}
                                onClick={() => navigate(`/gallery/${gallery.id}`)}
                                className="group relative aspect-[4/3] rounded-3xl bg-secondary/30 border border-white/5 overflow-hidden cursor-pointer hover:bg-secondary/50 transition-colors"
                            >
                                {/* Hover Effect Gradient */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity z-10" />

                                {/* Content */}
                                <div className="absolute inset-0 p-6 flex flex-col justify-between z-20">
                                    <div className="flex justify-between items-start">
                                        <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10">
                                            <Palette size={18} className="text-white/80" />
                                        </div>
                                        <button
                                            onClick={(e) => handleDelete(e, gallery.id)}
                                            className="p-2 rounded-full bg-white/10 backdrop-blur-md text-white/70 hover:bg-red-500/80 hover:text-white transition-all opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>

                                    <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                                        <h3 className="text-xl font-bold text-white group-hover:text-accent transition-colors">{gallery.name}</h3>
                                        <div className="flex items-center gap-3 mt-2 text-xs font-medium text-white/50 uppercase tracking-wider">
                                            <span className="flex items-center gap-1">
                                                <Calendar size={12} />
                                                {new Date(gallery.updated_at).toLocaleDateString()}
                                            </span>
                                            <span className="w-1 h-1 rounded-full bg-white/30" />
                                            <span>{gallery.theme}</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {/* Empty State Action Card */}
                    <motion.div
                        variants={item}
                        onClick={() => navigate('/create')}
                        className="group aspect-[4/3] rounded-3xl border-2 border-dashed border-muted-foreground/20 hover:border-accent/50 flex flex-col items-center justify-center cursor-pointer hover:bg-accent/5 transition-all gap-4"
                    >
                        <div className="p-4 rounded-full bg-secondary text-muted-foreground group-hover:text-accent group-hover:bg-accent/10 transition-colors">
                            <Plus size={32} />
                        </div>
                        <span className="text-muted-foreground font-medium group-hover:text-accent transition-colors">Create New Gallery</span>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
}
