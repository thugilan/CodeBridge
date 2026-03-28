import { motion, AnimatePresence } from 'framer-motion';

export default function ExplainDrawer({ isOpen, onClose, mappings }) {
    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className="absolute bottom-0 left-[40px] right-[40px] h-[40%] bg-[#0a0a0a] border-t border-[#222222] z-40 rounded-t-[12px] flex flex-col shadow-[0_-10px_40px_rgba(0,0,0,0.5)]"
        >
            {/* Top Header & Drag Handle */}
            <div className="w-full flex items-center justify-between px-[20px] py-[12px] border-b border-[#222222] relative group">
                <div className="absolute left-1/2 -translate-x-1/2 top-4 w-[32px] h-[3px] bg-[#333333] rounded-[2px] cursor-ns-resize hover:bg-[#555] transition-colors" />

                <span className="text-white text-[13px] font-medium tracking-[0.02em] mt-2">
                    Syntax Explanation
                </span>

                <button
                    onClick={onClose}
                    className="text-[#666] hover:text-white transition-colors mt-2"
                >
                    <span className="text-[18px] leading-none">&times;</span>
                </button>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto scrollbar-hide p-[30px]">
                <div className="max-w-[720px] mx-auto flex flex-col">

                    <AnimatePresence mode="popLayout">
                        {mappings && mappings.map((m, i) => (
                            <motion.div
                                key={m.id}
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: i * 0.05, ease: [0.25, 0.1, 0.25, 1] }}
                                className="group flex items-start gap-8 py-6 border-b border-[#111] hover:bg-white/[0.02] transition-colors duration-300 px-4 -mx-4 rounded-[8px] cursor-pointer"
                                onMouseEnter={() => window.dispatchEvent(new CustomEvent('map-hover', { detail: m.id }))}
                                onMouseLeave={() => window.dispatchEvent(new CustomEvent('map-hover', { detail: null }))}
                            >
                                <div className="flex flex-col gap-1 w-[160px] flex-shrink-0">
                                    <div className="flex items-center gap-2">
                                        <code className="text-[#fff] text-[12px] bg-[#111] px-1.5 py-0.5 rounded-[4px]">{m.sourceElement}</code>
                                        <span className="text-[#444] text-[12px]">&middot;</span>
                                        <code className="text-[#888] text-[12px]">{m.targetElement}</code>
                                    </div>
                                    <span className="text-[#444] text-[10px] uppercase tracking-[0.1em] font-medium">{m.category}</span>
                                </div>

                                <div className="flex-1 text-[#aaaaaa] text-[14px] leading-[1.6] font-light group-hover:text-white transition-colors duration-300">
                                    {m.explanation}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {(!mappings || mappings.length === 0) && (
                        <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                            <div className="w-48 h-[1px] bg-[#111] mb-6" />
                            <div className="text-[#444] text-[12px] uppercase tracking-[0.2em]">Analyzing Syntax Parallels</div>
                        </div>
                    )}

                </div>
            </div>
        </motion.div>
    );
}
