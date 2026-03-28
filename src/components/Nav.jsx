import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../store/sessionStore';
import { Menu, X } from 'lucide-react';

export default function Nav() {
    const { sourceLang, targetLang, activeTab, setActiveTab } = useSessionStore();
    const hasLanguages = sourceLang && targetLang;
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navBg = hasLanguages || isScrolled ? 'bg-black/80 backdrop-blur-[20px]' : 'bg-transparent';

    const handleTabClick = (tab) => {
        setActiveTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setMobileMenuOpen(false);
    };

    return (
        <>
            <nav className={`fixed top-0 left-0 w-full h-[52px] z-50 border-b border-[#222222] transition-colors duration-300 ${navBg}`}>
                <div className="max-w-[1200px] h-full mx-auto px-6 flex items-center justify-between">
                    <div className="text-white font-light text-[18px] tracking-[-0.01em]">
                        CodeBridge
                    </div>

                    <div className="hidden md:flex items-center gap-8">
                        {['learn', 'try', 'compete'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => handleTabClick(tab)}
                                className={`text-[14px] capitalize transition-colors duration-200 ${activeTab === tab ? 'text-white' : 'text-[#666666] hover:text-white'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <button
                        className="md:hidden text-white"
                        onClick={() => setMobileMenuOpen(true)}
                    >
                        <Menu size={24} strokeWidth={1} />
                    </button>
                </div>
            </nav>

            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center"
                    >
                        <button
                            className="absolute top-4 right-6 text-[#666666] hover:text-white"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <X size={28} strokeWidth={1} />
                        </button>

                        <div className="flex flex-col items-center gap-8">
                            {['learn', 'try', 'compete'].map((tab, i) => (
                                <motion.button
                                    key={tab}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                                    onClick={() => handleTabClick(tab)}
                                    className={`text-[32px] capitalize font-light ${activeTab === tab ? 'text-white' : 'text-[#666666] hover:text-white'}`}
                                >
                                    {tab}
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
