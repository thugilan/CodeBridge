import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ArrowOverlay({ mappings }) {
    const [hoveredId, setHoveredId] = useState(null);

    useEffect(() => {
        const handleHover = (e) => setHoveredId(e.detail);
        window.addEventListener('map-hover', handleHover);
        return () => window.removeEventListener('map-hover', handleHover);
    }, []);

    if (!mappings || mappings.length === 0) return null;

    const startX = window.innerWidth * 0.25;
    const endX = window.innerWidth * 0.75;
    const baseY = 300;

    const arrows = mappings.map((m, i) => {
        const yOffset = i * 60;
        const sY = baseY + yOffset;
        const eY = baseY + yOffset + (i % 2 === 0 ? 20 : -20);

        const cp1X = startX + 60;
        const cp1Y = sY;
        const cp2X = endX - 60;
        const cp2Y = eY;

        return {
            ...m,
            path: `M ${startX} ${sY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${endX} ${eY}`,
            midX: (startX + endX) / 2,
            midY: (sY + eY) / 2
        };
    });

    return (
        <div className="absolute inset-0 pointer-events-none z-30">
            <svg className="w-full h-full" style={{ overflow: 'visible' }}>
                <defs>
                    <marker id="try-arrowhead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                        <polygon points="0 0, 6 3, 0 6" fill="#444444" className="transition-colors duration-200" />
                    </marker>
                    <marker id="try-arrowhead-hover" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                        <polygon points="0 0, 6 3, 0 6" fill="#aaaaaa" className="transition-colors duration-200" />
                    </marker>
                </defs>

                <AnimatePresence>
                    {arrows.map((arrow, i) => {
                        const isHovered = hoveredId === arrow.id;
                        return (
                            <g key={arrow.id} className="pointer-events-auto">
                                <motion.path
                                    d={arrow.path}
                                    initial={{ strokeDasharray: 1500, strokeDashoffset: 1500 }}
                                    animate={{ strokeDashoffset: 0 }}
                                    transition={{ duration: 0.5, delay: i * 0.15, ease: "easeOut" }}
                                    fill="none"
                                    stroke={isHovered ? "#aaaaaa" : "#444444"}
                                    strokeWidth="1.5"
                                    markerEnd={isHovered ? "url(#try-arrowhead-hover)" : "url(#try-arrowhead)"}
                                    className="transition-colors duration-200 cursor-pointer"
                                    onMouseEnter={() => setHoveredId(arrow.id)}
                                    onMouseLeave={() => setHoveredId(null)}
                                />

                                {isHovered && (
                                    <foreignObject
                                        x={arrow.midX - 100}
                                        y={arrow.midY - 40}
                                        width="200"
                                        height="80"
                                        className="pointer-events-none"
                                    >
                                        <div className="flex justify-center items-center h-full">
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="bg-[#111] border border-[#333] text-white text-[12px] rounded-[4px] px-[10px] py-[6px] shadow-xl whitespace-nowrap flex flex-col items-center gap-1"
                                            >
                                                <span>{arrow.explanation}</span>
                                                <span className="text-[9px] uppercase tracking-wider text-[#888] border border-[#333] rounded px-1">
                                                    {arrow.category}
                                                </span>
                                            </motion.div>
                                        </div>
                                    </foreignObject>
                                )}
                            </g>
                        );
                    })}
                </AnimatePresence>
            </svg>
        </div>
    );
}
