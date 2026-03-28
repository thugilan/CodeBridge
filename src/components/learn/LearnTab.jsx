import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import { generateLesson } from '../../lib/kimiApi';
import LessonSidebar, { FLAT_LESSONS } from './LessonSidebar';
import SyntaxMap from './SyntaxMap';
import QuizBlock from './QuizBlock';

export default function LearnTab() {
    const { sourceLang, targetLang, currentLesson, setCurrentLesson, completeLesson, lessonCache, setCachedLesson } = useSessionStore();
    const [lessonData, setLessonData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Default to first lesson if none selected
    useEffect(() => {
        if (!currentLesson && FLAT_LESSONS.length > 0) {
            setCurrentLesson(FLAT_LESSONS[0].title);
        }
    }, [currentLesson, setCurrentLesson]);

    useEffect(() => {
        if (!currentLesson || !sourceLang || !targetLang) return;

        let isMounted = true;
        const fetchLesson = async () => {
            const cacheKey = `${sourceLang}-${targetLang}-${currentLesson}`;

            // If in cache, use it immediately (with a tiny delay for smooth animation)
            if (lessonCache[cacheKey]) {
                setLoading(true);
                await new Promise(r => setTimeout(r, 300)); // Smooth transition delay
                if (isMounted) {
                    setLessonData(lessonCache[cacheKey]);
                    setLoading(false);
                    setError(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
                return;
            }

            setLoading(true);
            try {
                const data = await generateLesson(currentLesson, sourceLang, targetLang);
                if (isMounted) {
                    setLessonData(data);
                    setCachedLesson(cacheKey, data);
                    setLoading(false);
                    setError(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            } catch (err) {
                console.error("Failed to fetch lesson", err);
                if (isMounted) {
                    setError("Failed to load lesson. Please check your API key or connection.");
                    setLoading(false);
                }
            }
        };

        fetchLesson();

        return () => { isMounted = false; };
    }, [currentLesson, sourceLang, targetLang, lessonCache, setCachedLesson]);

    const currentIndex = FLAT_LESSONS.findIndex(l => l.title === currentLesson);
    const currentCategory = currentIndex !== -1 ? FLAT_LESSONS[currentIndex].category : '';
    const hasPrev = currentIndex > 0;
    const hasNext = currentIndex < FLAT_LESSONS.length - 1;

    const handlePrev = () => {
        if (hasPrev) setCurrentLesson(FLAT_LESSONS[currentIndex - 1].title);
    };

    const handleNext = () => {
        if (hasNext) setCurrentLesson(FLAT_LESSONS[currentIndex + 1].title);
    };

    const handleQuizComplete = () => {
        completeLesson(currentLesson, currentLesson);
        if (hasNext) {
            setCurrentLesson(FLAT_LESSONS[currentIndex + 1].title);
        }
    };

    return (
        <div className="w-full flex">
            {/* Loading Progress Bar */}
            {loading && (
                <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: [0, 0.5, 0.8, 1] }}
                    transition={{ duration: 2, ease: "easeOut" }}
                    className="fixed top-[140px] left-0 h-[1px] bg-white w-full z-50 origin-left"
                />
            )}

            {/* Left Sidebar */}
            <LessonSidebar />

            {/* Main Content Area */}
            <div className="flex-1 ml-[260px] pb-24 relative overflow-hidden">
                <div className="max-w-[680px] mx-auto px-8 lg:px-12 w-full mt-12">

                    <AnimatePresence mode="wait">
                        {error ? (
                            <div className="py-20 text-center">
                                <p className="text-[#555] mb-6">{error}</p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="px-6 py-2 border border-[#333] text-[#888] rounded-full text-[13px] hover:border-white hover:text-white transition-colors"
                                >
                                    Retry
                                </button>
                            </div>
                        ) : !loading && lessonData ? (
                            <motion.div
                                key={currentLesson}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                            >
                                {/* Breadcrumb */}
                                <div className="text-[#555] text-[12px] tracking-[0.02em] mb-4">
                                    Learn &rsaquo; {currentCategory} &rsaquo; {currentLesson}
                                </div>

                                {/* Lesson Title */}
                                <h1 className="text-white text-[36px] font-light tracking-[-0.02em] leading-tight mb-6">
                                    {lessonData.title || currentLesson}
                                </h1>

                                {/* Explanation */}
                                <p className="text-[#cccccc] text-[16px] leading-[1.8] mb-12 font-light">
                                    {lessonData.explanation}
                                </p>

                                {/* Visual Map Placeholder */}
                                <div className="mb-12">
                                    <SyntaxMap
                                        sourceCode={lessonData.sourceExample}
                                        targetCode={lessonData.targetExample}
                                        mappings={lessonData.mappings || []}
                                    />
                                </div>

                                {/* Key Differences */}
                                {lessonData.keyDifferences && lessonData.keyDifferences.length > 0 && (
                                    <div className="mb-12">
                                        <h3 className="text-white text-[18px] font-light mb-4">Key differences</h3>
                                        <div className="flex flex-col border-t border-[#222]">
                                            {lessonData.keyDifferences.map((diff, idx) => (
                                                <div key={idx} className="py-4 border-b border-[#222] flex items-start gap-4">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-white flex-shrink-0 mt-[10px]" />
                                                    <span className="text-[#ccc] text-[15px] leading-relaxed font-light">{diff}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Quiz */}
                                <QuizBlock
                                    questions={lessonData.quiz}
                                    onComplete={handleQuizComplete}
                                />

                                {/* Prev Next Nav */}
                                <div className="flex justify-between items-center border-t border-[#222] pt-8 mt-12">
                                    <button
                                        onClick={handlePrev}
                                        disabled={!hasPrev}
                                        className="px-[20px] py-[8px] rounded-[6px] border border-white text-white text-[13px] transition-colors disabled:opacity-30 disabled:border-[#444] hover:bg-white hover:text-black disabled:hover:bg-transparent disabled:hover:text-white"
                                    >
                                        &larr; Previous
                                    </button>
                                    <button
                                        onClick={handleNext}
                                        disabled={!hasNext}
                                        className="px-[20px] py-[8px] rounded-[6px] border border-white text-white text-[13px] transition-colors disabled:opacity-30 disabled:border-[#444] hover:bg-white hover:text-black disabled:hover:bg-transparent disabled:hover:text-white"
                                    >
                                        Next &rarr;
                                    </button>
                                </div>

                            </motion.div>
                        ) : (
                            <motion.div
                                key="loading-skeleton"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                                className="w-full flex flex-col gap-6"
                            >
                                <div className="w-32 h-4 bg-[#111] rounded animate-pulse" />
                                <div className="w-3/4 h-12 bg-[#111] rounded animate-pulse mb-6" />
                                <div className="w-full h-8 bg-[#111] rounded animate-pulse" />
                                <div className="w-full h-8 bg-[#111] rounded animate-pulse" />
                                <div className="w-2/3 h-8 bg-[#111] rounded animate-pulse mb-8" />

                                <div className="w-full h-48 bg-[#111] rounded-[12px] animate-pulse" />
                            </motion.div>
                        )}
                    </AnimatePresence>

                </div>
            </div>
        </div>
    );
}
