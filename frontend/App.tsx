import { Routes, Route, useLocation } from 'react-router-dom';
import GalleryHub from './GalleryHub';
import CreateGallery from './CreateGallery';
import Settings from './Settings';
import { AnimatePresence } from 'framer-motion';
import { ThemeProvider } from './ThemeContext';

import GalleryView from './GalleryView';
import PresentationView from './PresentationView';

function App() {
    const location = useLocation();

    return (
        <ThemeProvider defaultTheme="dark" storageKey="artnest-ui-theme">
            <div className="h-screen w-screen flex flex-col bg-background text-primary-foreground transition-colors duration-300">
                {/* Draggable Title Bar Area */}
                <div className="h-8 w-full app-drag-region shrink-0 flex items-center justify-center pointer-events-none z-50">
                    <span className="text-xs text-muted-foreground font-medium opacity-50 select-none">ArtNest</span>
                </div>

                <main className="flex-1 relative overflow-hidden">
                    <AnimatePresence mode="wait">
                        <Routes location={location} key={location.pathname}>
                            <Route path="/" element={<GalleryHub />} />
                            <Route path="/create" element={<CreateGallery />} />
                            <Route path="/gallery/:id" element={<GalleryView />} />
                            <Route path="/presentation/:id" element={<PresentationView />} />
                            <Route path="/settings" element={<Settings />} />
                        </Routes>
                    </AnimatePresence>
                </main>
            </div>
        </ThemeProvider>
    );
}

export default App;
