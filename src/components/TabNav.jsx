import { motion } from 'framer-motion';
import { useSessionStore } from '../store/sessionStore';

export default function TabNav() {
    const { sourceLang, targetLang, activeTab, setActiveTab } = useSessionStore();

    if (!sourceLang || !targetLang) return null;

    const tabs = ['learn', 'try', 'compete'];

    const getHintText = () => {
        switch (activeTab) {
            case 'learn': return `Studying ${targetLang} as a ${sourceLang} developer`;
            case 'try': return `Write in ${sourceLang} or ${targetLang} — or both with Jython`;
            case 'compete': return `Beginner problems to lock in your ${targetLang} skills`;
            default: return '';
        }
    };

    return (
        <div className="fixed top-[52px] left-0 w-full z-40 bg-black border-b border-[#222222]">
            <div className="max-w-[1200px] mx-auto px-6 h-[48px] flex items-center justify-center relative">
                <div className="flex w-full md:w-auto md:gap-[48px] h-full">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`relative flex-1 md:flex-none h-full flex items-center justify-center text-[14px] capitalize tracking-[0.01em] transition-colors duration-200 ${activeTab === tab ? 'text-white' : 'text-[#666666] hover:text-white'
                                }`}
                        >
                            <span>{tab}</span>
                            {activeTab === tab && (
                                <motion.div
                                    layoutId="activeTabIndicator"
                                    className="absolute bottom-0 h-[1px] bg-white w-full"
                                    transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>
            <div className="h-[40px] flex items-center justify-center border-b border-[#111111]">
                <motion.p
                    key={activeTab}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-[#555555] text-[12px]"
                >
                    {getHintText()}
                </motion.p>
            </div>
        </div>
    );
}
