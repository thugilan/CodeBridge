import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import { suggestProblems } from '../../lib/kimiApi';
import { Check, ArrowRight } from 'lucide-react';

const HARDCODED_PROBLEMS = [
    { slug: 'two-sum', title: 'Two Sum', concept: 'Arrays', difficulty: 'Easy' },
    { slug: 'best-time-to-buy-and-sell-stock', title: 'Best Time to Buy and Sell Stock', concept: 'Arrays', difficulty: 'Easy' },
    { slug: 'contains-duplicate', title: 'Contains Duplicate', concept: 'Arrays', difficulty: 'Easy' },
    { slug: 'maximum-subarray', title: 'Maximum Subarray', concept: 'Arrays', difficulty: 'Medium' },

    { slug: 'valid-anagram', title: 'Valid Anagram', concept: 'Strings', difficulty: 'Easy' },
    { slug: 'valid-palindrome', title: 'Valid Palindrome', concept: 'Strings', difficulty: 'Easy' },
    { slug: 'longest-common-prefix', title: 'Longest Common Prefix', concept: 'Strings', difficulty: 'Easy' },
    { slug: 'reverse-string', title: 'Reverse String', concept: 'Strings', difficulty: 'Easy' },

    { slug: 'fizz-buzz', title: 'Fizz Buzz', concept: 'Loops', difficulty: 'Easy' },
    { slug: 'count-and-say', title: 'Count Digits', concept: 'Loops', difficulty: 'Medium' }, // Approximation
    { slug: 'reverse-integer', title: 'Reverse Integer', concept: 'Loops', difficulty: 'Medium' },
    { slug: 'power-of-two', title: 'Power of Two', concept: 'Loops', difficulty: 'Easy' },

    { slug: 'factorial-trailing-zeroes', title: 'Factorial', concept: 'Functions', difficulty: 'Medium' },
    { slug: 'fibonacci-number', title: 'Fibonacci Number', concept: 'Functions', difficulty: 'Easy' },
    { slug: 'palindrome-number', title: 'Palindrome Number', concept: 'Functions', difficulty: 'Easy' },

    { slug: 'design-parking-system', title: 'Design Parking System', concept: 'OOP', difficulty: 'Easy' },
    { slug: 'design-hashmap', title: 'Design HashMap', concept: 'OOP', difficulty: 'Easy' },
    { slug: 'min-stack', title: 'Min Stack', concept: 'OOP', difficulty: 'Medium' }
];

const FILTERS = ['All', 'Arrays', 'Strings', 'Loops', 'Functions', 'OOP'];

export default function CompeteTab() {
    const { recentConcepts, solvedProblems, markSolved } = useSessionStore();
    const [suggestions, setSuggestions] = useState([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(true);
    const [activeFilter, setActiveFilter] = useState('All');

    useEffect(() => {
        let isMounted = true;
        const fetchSuggestions = async () => {
            setLoadingSuggestions(true);
            try {
                const conceptsToSend = recentConcepts.length > 0 ? recentConcepts : ['Basic Syntax', 'Arrays'];
                const data = await suggestProblems(conceptsToSend);
                if (isMounted) {
                    setSuggestions(Array.isArray(data) ? data : []);
                    setLoadingSuggestions(false);
                }
            } catch (err) {
                console.error(err);
                if (isMounted) setLoadingSuggestions(false);
            }
        };
        fetchSuggestions();
        return () => { isMounted = false; };
    }, [recentConcepts]);

    const handleProblemClick = (slug) => {
        window.open(`https://leetcode.com/problems/${slug}/`, '_blank');
        markSolved(slug);
    };

    const filteredProblems = activeFilter === 'All'
        ? HARDCODED_PROBLEMS
        : HARDCODED_PROBLEMS.filter(p => p.concept === activeFilter);

    return (
        <div className="w-full flex justify-center pb-24 h-full">
            <div className="w-full max-w-[820px] px-[60px] pt-12">

                {/* TOP SECTION: Suggested for you */}
                <div className="mb-12">
                    <div className="text-[#888888] text-[11px] uppercase tracking-[0.08em] mb-1">
                        Suggested for you
                    </div>
                    <div className="text-[#555] text-[12px] mb-[24px]">
                        Based on what you just learned
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {loadingSuggestions ? (
                            // Skeleton loading
                            [1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="bg-[#111111] border border-[#222222] rounded-[12px] p-[20px] h-[140px] relative overflow-hidden"
                                >
                                    <motion.div
                                        animate={{ x: ["-100%", "200%"] }}
                                        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                                        className="absolute inset-0 bg-gradient-to-r from-transparent via-[#1a1a1a] to-transparent w-full h-full"
                                    />
                                    <div className="w-3/4 h-5 bg-[#222] rounded mb-8" />
                                    <div className="w-1/3 h-4 bg-[#222] rounded mb-3" />
                                    <div className="w-1/4 h-3 bg-[#222] rounded" />
                                </div>
                            ))
                        ) : (
                            // Actual suggestions
                            suggestions.map((p, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1, duration: 0.4 }}
                                    onClick={() => handleProblemClick(p.leetcodeSlug || p.title.toLowerCase().replace(/\s+/g, '-'))}
                                    className="group bg-[#111111] border border-[#222222] rounded-[12px] p-[20px] cursor-pointer hover:border-[#444444] hover:-translate-y-[2px] transition-all duration-200 flex flex-col justify-between min-h-[140px]"
                                >
                                    <div>
                                        <h3 className="text-white text-[15px] font-normal leading-snug mb-4">
                                            {p.title}
                                        </h3>
                                    </div>
                                    <div className="flex items-center justify-between mt-4">
                                        <div className="flex items-center gap-3">
                                            <span className="border border-white/20 bg-transparent text-[#888] text-[11px] uppercase px-2 py-0.5 rounded-[4px]">
                                                {p.concept}
                                            </span>
                                            <span className="text-[#555] text-[12px]">{p.difficulty}</span>
                                        </div>
                                        <ArrowRight size={16} className="text-[#555] group-hover:text-white transition-colors" />
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* DIVIDER */}
                <div className="w-full h-[1px] bg-[#222222] my-[48px]" />

                {/* FULL PROBLEM LIST */}
                <div>
                    <div className="text-[#888888] text-[11px] uppercase tracking-[0.08em] mb-6">
                        All Problems
                    </div>

                    <div className="flex flex-wrap gap-3 mb-8">
                        {FILTERS.map((f) => {
                            const isActive = activeFilter === f;
                            return (
                                <button
                                    key={f}
                                    onClick={() => setActiveFilter(f)}
                                    className={`text-[12px] px-[14px] py-[6px] rounded-[20px] transition-colors duration-150 ${isActive
                                            ? 'border border-white text-white bg-transparent'
                                            : 'border border-[#333] text-[#888] bg-transparent hover:text-white hover:border-[#555]'
                                        }`}
                                >
                                    {f}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex flex-col border border-[#1a1a1a] rounded-[12px] overflow-hidden bg-[#050505]">
                        <AnimatePresence mode="popLayout">
                            {filteredProblems.map((p, idx) => {
                                const isSolved = solvedProblems.includes(p.slug);
                                return (
                                    <motion.div
                                        key={p.slug}
                                        layout
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        onClick={() => handleProblemClick(p.slug)}
                                        className="group flex flex-row items-center p-4 py-5 border-b border-[#1a1a1a] last:border-b-0 hover:bg-[#0d0d0d] cursor-pointer transition-colors duration-150"
                                    >
                                        <div className="text-[#444] font-mono text-[13px] w-[32px] flex-shrink-0">
                                            {(idx + 1).toString().padStart(2, '0')}
                                        </div>
                                        <div className="text-[#ccc] text-[15px] flex-grow font-light group-hover:text-white transition-colors">
                                            {p.title}
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <span className="border border-white/20 bg-transparent text-[#888] text-[11px] uppercase px-2 py-0.5 rounded-[4px] min-w-[60px] text-center hidden sm:block">
                                                {p.concept}
                                            </span>
                                            <span className="text-[#555] text-[12px] w-[80px]">
                                                {p.difficulty}
                                            </span>
                                            <div className="w-[20px] flex justify-end">
                                                {isSolved ? (
                                                    <Check size={16} className="text-white" strokeWidth={1.5} />
                                                ) : (
                                                    <ArrowRight size={16} className="text-[#444] group-hover:text-white transition-colors" />
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>

                        {filteredProblems.length === 0 && (
                            <div className="p-8 text-center text-[#555] text-[13px]">
                                No problems found for this category.
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
