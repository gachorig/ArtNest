import { motion } from 'framer-motion';
import { ArrowLeft, Moon, Sun, Laptop, Database, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTheme } from './ThemeContext';

export default function Settings() {
    const navigate = useNavigate();
    const { theme, setTheme } = useTheme();
    const [appInfo, setAppInfo] = useState<{ version: string; userData: string } | null>(null);

    useEffect(() => {
        loadAppInfo();
    }, []);

    const loadAppInfo = async () => {
        try {
            const info = await (window as any).api.getAppInfo();
            setAppInfo(info);
        } catch (err) {
            console.error("Failed to load app info", err);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full w-full bg-background p-8 md:p-12 overflow-y-auto"
        >
            <div className="max-w-3xl mx-auto">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-12 group"
                >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Back</span>
                </button>

                <h1 className="text-4xl font-bold text-primary-foreground mb-10">Settings</h1>

                <div className="space-y-8">
                    {/* Appearance Section */}
                    <section className="bg-secondary/30 rounded-3xl p-8 border border-white/5">
                        <h2 className="text-xl font-bold text-primary-foreground mb-6 flex items-center gap-2">
                            <Laptop size={20} className="text-accent" />
                            <span>Appearance</span>
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <button
                                onClick={() => setTheme('light')}
                                className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${theme === 'light'
                                        ? 'border-accent bg-accent/10 text-primary-foreground'
                                        : 'border-transparent bg-secondary/50 text-muted-foreground hover:bg-secondary'
                                    }`}
                            >
                                <Sun size={24} />
                                <span className="font-medium">Light</span>
                            </button>
                            <button
                                onClick={() => setTheme('dark')}
                                className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${theme === 'dark'
                                        ? 'border-accent bg-accent/10 text-primary-foreground'
                                        : 'border-transparent bg-secondary/50 text-muted-foreground hover:bg-secondary'
                                    }`}
                            >
                                <Moon size={24} />
                                <span className="font-medium">Dark</span>
                            </button>
                            <button
                                onClick={() => setTheme('system')} // Assuming ThemeContext supports 'system' or maps to check logic
                                className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${theme === 'system' // Use 'system' if supported, else this button might be illustrative
                                        ? 'border-accent bg-accent/10 text-primary-foreground'
                                        : 'border-transparent bg-secondary/50 text-muted-foreground hover:bg-secondary'
                                    }`}
                            >
                                <Laptop size={24} />
                                <span className="font-medium">System</span>
                            </button>
                        </div>
                    </section>

                    {/* About Section */}
                    <section className="bg-secondary/30 rounded-3xl p-8 border border-white/5">
                        <h2 className="text-xl font-bold text-primary-foreground mb-6 flex items-center gap-2">
                            <Info size={20} className="text-accent" />
                            <span>About ArtNest</span>
                        </h2>

                        <div className="space-y-6">
                            <div className="flex flex-col md:flex-row justify-between md:items-center gap-2 pb-6 border-b border-white/5">
                                <span className="text-muted-foreground">App Version</span>
                                <span className="font-mono text-primary-foreground bg-white/5 px-3 py-1 rounded-lg">
                                    {appInfo?.version || 'Dev Build'}
                                </span>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 text-muted-foreground mb-3">
                                    <Database size={16} />
                                    <span>Data Storage</span>
                                </div>
                                <div className="bg-black/40 p-4 rounded-xl font-mono text-xs text-muted-foreground break-all select-all hover:bg-black/60 transition-colors cursor-text">
                                    {appInfo?.userData || 'Loading...'}
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </motion.div>
    );
}
