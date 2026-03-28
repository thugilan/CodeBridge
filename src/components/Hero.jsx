import { motion } from 'framer-motion';
import { useSessionStore } from '../store/sessionStore';
import { Code2, Play, GitMerge } from 'lucide-react';

export default function Hero({ onOpenPicker }) {
    const { sourceLang, targetLang } = useSessionStore();

    if (sourceLang && targetLang) return null;

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15,
                delayChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        show: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }
        }
    };

    return (
        <div className="min-h-screen pt-[52px] bg-black flex flex-col relative overflow-hidden">
            <div className="flex-grow flex items-center justify-center px-6">
                <motion.div
                    className="max-w-[800px] w-full text-center flex flex-col items-center"
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                >
                    <motion.div variants={itemVariants} className="text-[#888888] text-[11px] uppercase tracking-[0.12em] mb-8">
                        AI-Powered Language Learning
                    </motion.div>

                    <motion.h1 variants={itemVariants} className="text-white text-[56px] md:text-[72px] font-light leading-[1.1] tracking-[-0.03em] mb-6">
                        You already speak<br />one language.
                    </motion.h1>

                    <motion.p variants={itemVariants} className="text-[#888888] text-[18px] max-w-[500px]">
                        Learn another through what you already know.
                    </motion.p>

                    <motion.div variants={itemVariants} className="flex gap-4 mt-12">
                        <button
                            onClick={onOpenPicker}
                            className="px-8 py-[14px] rounded-[8px] border border-white text-white text-[14px] transition-colors duration-200 hover:bg-white hover:text-black"
                        >
                            Start Learning
                        </button>
                        <button
                            onClick={onOpenPicker}
                            className="px-6 py-[14px] text-[#888888] text-[14px] hover:text-white transition-colors duration-200"
                        >
                            See it in action
                        </button>
                    </motion.div>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
                className="absolute bottom-32 left-1/2 -translate-x-1/2 h-[40px] flex items-center justify-center opacity-70"
            >
                <motion.div
                    animate={{ opacity: [0.2, 1, 0.2] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="w-[1px] h-full bg-white"
                />
            </motion.div>

            <div className="w-full border-t border-[#222222]">
                <div className="max-w-[1200px] mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-12">

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
                        className="flex flex-col items-center text-center"
                    >
                        <GitMerge size={24} strokeWidth={1} className="text-white mb-6" />
                        <h3 className="text-white text-[16px] mb-2 font-medium">Know one, learn another</h3>
                        <p className="text-[#888888] text-[14px]">Leverages your existing syntax knowledge.</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                        className="flex flex-col items-center text-center"
                    >
                        <Play size={24} strokeWidth={1} className="text-white mb-6" />
                        <h3 className="text-white text-[16px] mb-2 font-medium">Live code execution</h3>
                        <p className="text-[#888888] text-[14px]">Java, Python, and Jython in the browser.</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                        className="flex flex-col items-center text-center"
                    >
                        <Code2 size={24} strokeWidth={1} className="text-white mb-6" />
                        <h3 className="text-white text-[16px] mb-2 font-medium">AI-powered explanations</h3>
                        <p className="text-[#888888] text-[14px]">Visual syntax mapping between languages.</p>
                    </motion.div>

                </div>
            </div>
        </div>
    );
}
