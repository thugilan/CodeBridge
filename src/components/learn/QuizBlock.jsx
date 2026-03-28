import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';

export default function QuizBlock({ questions, onComplete }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOpt, setSelectedOpt] = useState(null);
    const [isCorrect, setIsCorrect] = useState(null);
    const [isComplete, setIsComplete] = useState(false);

    if (!questions || questions.length === 0) return null;

    const currentQ = questions[currentIndex];
    const progressPercent = ((currentIndex) / questions.length) * 100;

    const handleSelect = (index) => {
        if (selectedOpt !== null) return; // Prevent multiple selects
        setSelectedOpt(index);
        if (index === currentQ.correctIndex) {
            setIsCorrect(true);
        } else {
            setIsCorrect(false);
        }
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setSelectedOpt(null);
            setIsCorrect(null);
        } else {
            setIsComplete(true);
            onComplete?.();
        }
    };

    if (isComplete) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-[#050505] border border-[#222] rounded-[12px] p-8 flex flex-col items-center text-center mt-12 mb-24"
            >
                <div className="w-12 h-12 rounded-full border border-white flex items-center justify-center mb-4">
                    <Check size={24} className="text-white" strokeWidth={1.5} />
                </div>
                <h3 className="text-white text-[18px] mb-6">Lesson complete</h3>
                <button className="px-6 py-3 border border-white text-white rounded-[8px] text-[14px] hover:bg-white hover:text-black transition-colors">
                    Continue &rarr;
                </button>
            </motion.div>
        );
    }

    return (
        <div className="w-full mt-12 mb-24 relative">
            <div className="flex justify-between items-center mb-4 text-[#555] text-[12px]">
                <span>Concept Check</span>
                <span>{currentIndex + 1} of {questions.length}</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-[2px] bg-[#222] mb-8 relative">
                <motion.div
                    className="absolute top-0 left-0 h-full bg-white"
                    initial={{ width: `${((currentIndex) / questions.length) * 100}%` }}
                    animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                />
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    <h3 className="text-white text-[20px] font-light mb-8 !leading-snug">
                        {currentQ.question}
                    </h3>

                    <div className="flex flex-col gap-3">
                        {currentQ.options.map((opt, i) => {
                            const isSelected = selectedOpt === i;
                            const isCorrectOpt = i === currentQ.correctIndex;
                            let btnClass = "border border-[#333] text-[#ccc] bg-transparent hover:border-[#666]";
                            let icon = null;

                            if (selectedOpt !== null) {
                                if (isSelected && isCorrect) {
                                    btnClass = "border border-white bg-white/5 text-white";
                                    icon = <Check size={18} className="text-white" />;
                                } else if (isSelected && !isCorrect) {
                                    btnClass = "border border-[#444] text-[#555] bg-transparent";
                                    icon = <X size={18} className="text-[#555]" />;
                                } else {
                                    btnClass = "border border-[#222] text-[#444] bg-transparent opacity-50";
                                }
                            }

                            return (
                                <motion.button
                                    key={i}
                                    animate={isSelected && !isCorrect ? { x: [0, -8, 8, -4, 4, 0] } : { x: 0 }}
                                    transition={{ duration: 0.4 }}
                                    onClick={() => handleSelect(i)}
                                    className={`w-full text-left p-[14px] px-[20px] rounded-[8px] text-[15px] flex justify-between items-center transition-all duration-150 ${btnClass}`}
                                >
                                    <span>{opt}</span>
                                    {icon}
                                </motion.button>
                            );
                        })}
                    </div>

                    <AnimatePresence>
                        {selectedOpt !== null && (
                            <motion.div
                                initial={{ opacity: 0, y: -10, height: 0 }}
                                animate={{ opacity: 1, y: 0, height: 'auto' }}
                                className="mt-6 flex flex-col items-start gap-4 overflow-hidden"
                            >
                                <p className="text-[#888] text-[14px]">
                                    {isCorrect ? "Correct!" : "Not quite. Review the concept above."}
                                </p>
                                {isCorrect && (
                                    <button
                                        onClick={handleNext}
                                        className="px-6 py-2 border border-white text-white rounded-[6px] text-[13px] hover:bg-white hover:text-black transition-colors"
                                    >
                                        Next &rarr;
                                    </button>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
