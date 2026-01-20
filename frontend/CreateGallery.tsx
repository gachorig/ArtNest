import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Layout, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const themes = [
    { id: 'minimalist', name: 'Minimalist', color: 'bg-zinc-100', text: 'text-zinc-900', description: 'Clean lines and ample whitespace.' },
    { id: 'dark', name: 'Dark Void', color: 'bg-zinc-900', text: 'text-zinc-100', description: 'Immersive dark environment.' },
    { id: 'nature', name: 'Nature', color: 'bg-emerald-900', text: 'text-emerald-50', description: 'Organic tones and textures.' },
    { id: 'industrial', name: 'Industrial', color: 'bg-slate-700', text: 'text-slate-100', description: 'Raw concrete and steel aesthetics.' },
];

export default function CreateGallery() {
    const [name, setName] = useState('');
    const [selectedTheme, setSelectedTheme] = useState(themes[0].id);
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!name.trim()) return;

        setIsSubmitting(true);
        try {
            await (window as any).api.createGallery({ name, theme: selectedTheme });
            navigate('/');
        } catch (e) {
            console.error(e);
            setIsSubmitting(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="h-full w-full bg-background overflow-y-auto"
        >
            <div className="max-w-4xl mx-auto p-8 md:p-12">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-12 group"
                >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Back to Hub</span>
                </button>

                <h1 className="text-5xl font-bold tracking-tight text-primary-foreground mb-4">Create Gallery</h1>
                <p className="text-muted-foreground text-lg mb-12">Setup your new exhibition space.</p>

                <div className="space-y-12">
                    {/* Name Section */}
                    <section className="space-y-4">
                        <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Gallery Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                            placeholder="e.g. Modern Perspectives 2024"
                            className="w-full bg-transparent border-b-2 border-border p-4 text-3xl font-light text-foreground focus:border-accent outline-none placeholder:text-muted/20 transition-colors"
                            autoFocus
                        />
                    </section>

                    {/* Theme Section */}
                    <section className="space-y-6">
                        <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Select Environment</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {themes.map((theme) => (
                                <div
                                    key={theme.id}
                                    onClick={() => setSelectedTheme(theme.id)}
                                    className={`relative p-6 rounded-2xl cursor-pointer border-2 transition-all duration-300 group overflow-hidden ${selectedTheme === theme.id
                                        ? 'border-accent bg-secondary/50'
                                        : 'border-border bg-secondary/10 hover:border-border/80'
                                        }`}
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${theme.color} ${theme.text}`}>
                                            <Layout size={24} />
                                        </div>
                                        {selectedTheme === theme.id && (
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                className="bg-accent text-accent-foreground p-1 rounded-full"
                                            >
                                                <Check size={16} />
                                            </motion.div>
                                        )}
                                    </div>
                                    <h3 className={`text-lg font-bold mb-1 ${selectedTheme === theme.id ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-primary-foreground'}`}>
                                        {theme.name}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">{theme.description}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Action */}
                    <div className="pt-8">
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={!name || isSubmitting}
                            className={`w-full md:w-auto px-12 py-4 rounded-full font-bold text-lg transition-all transform active:scale-95 ${!name || isSubmitting
                                ? 'bg-secondary text-muted-foreground cursor-not-allowed opacity-50'
                                : 'bg-primary-foreground text-primary hover:bg-white/90 shadow-xl shadow-white/5'
                                }`}
                        >
                            {isSubmitting ? 'Architecting Space...' : 'Create Gallery'}
                        </button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
