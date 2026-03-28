import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSessionStore } from '../store/sessionStore';

const LANGUAGES = ['JavaScript', 'Python', 'Java', 'TypeScript', 'Go', 'Rust', 'C++'];

export default function LanguagePicker({ onClose }) {
    const { setLanguages } = useSessionStore();
    const [source, setSource] = useState('');
    const [target, setTarget] = useState('');

    const handleSourceChange = (e) => {
        const val = e.target.value;
        setSource(val);
        if (val === target) setTarget('');
    };

    const handleTargetChange = (e) => {
        const val = e.target.value;
        setTarget(val);
        if (val === source) setSource('');
    };

    const handleSubmit = () => {
        if (source && target) {
            setLanguages(source, target);
            onClose();
        }
    };

    const isReady = source && target;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
            className="fixed inset-0 z-[100] bg-[rgba(0,0,0,0.92)] backdrop-blur-[12px] flex items-center justify-center p-6"
        >
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
                className="w-full max-w-[480px] bg-[#111111] border border-[#222222] rounded-[12px] p-[48px]"
            >
                <h2 className="text-[28px] text-white font-light tracking-[-0.02em] mb-2">
                    What do you know?
                </h2>
                <p className="text-[#888888] text-[14px] mb-[32px]">
                    We'll teach you the rest.
                </p>

                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                        <label className="text-[#888888] text-[13px]">I know:</label>
                        <select
                            value={source}
                            onChange={handleSourceChange}
                            className="bg-black border border-[#333333] text-white text-[13px] p-[12px] px-[16px] rounded-[8px] outline-none focus:border-[#666666] transition-colors app-select"
                        >
                            <option value="" disabled>Select language</option>
                            {LANGUAGES.map(l => (
                                <option key={l} value={l}>{l}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-[#888888] text-[13px]">I want to learn:</label>
                        <select
                            value={target}
                            onChange={handleTargetChange}
                            className="bg-black border border-[#333333] text-white text-[13px] p-[12px] px-[16px] rounded-[8px] outline-none focus:border-[#666666] transition-colors app-select"
                        >
                            <option value="" disabled>Select language</option>
                            {LANGUAGES.map(l => (
                                <option key={l} value={l}>{l}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <button
                    onClick={handleSubmit}
                    disabled={!isReady}
                    className={`w-full mt-[32px] bg-white text-black text-[14px] font-medium p-[16px] rounded-[8px] transition-all duration-200 ${isReady ? 'opacity-100 hover:opacity-85' : 'opacity-40 cursor-not-allowed'
                        }`}
                >
                    Let's go &rarr;
                </button>
            </motion.div>
        </motion.div>
    );
}
