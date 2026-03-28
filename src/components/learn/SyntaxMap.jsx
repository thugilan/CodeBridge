import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Helper to wrap tokens in code with spans based on mappings
function highlightCode(code, mappings, isSource) {
    if (!code) return '';

    // A naive approach: we take the code and wrap matching strings
    // In a real app we'd use a parser, but here we replace carefully.
    let highlighted = code;

    if (mappings && mappings.length > 0) {
        mappings.forEach(m => {
            const token = isSource ? m.sourceElement : m.targetElement;
            if (token && highlighted.includes(token)) {
                // Only replace the first occurrence or carefully match
                // For simplicity in this vibe app, we'll replace all exact matches,
                // but it's better to just wrap securely.
                const id = m.id;
                const replacement = `<span data-mapping-id="${id}" class="mapping-token transition-all duration-200 cursor-pointer inline-block">${token}</span>`;
                // Escape regex
                const escapedToken = token.replace(/[.*+?^$\{body}()|[\]\\]/g, '\\$&');
                // Only replace if not already inside a span
                const regex = new RegExp(`(?<!<span[^>]*>)(?:${escapedToken})(?![^<]*</span>)`, 'g');
                highlighted = highlighted.replace(regex, replacement);
            }
        });
    }

    return highlighted;
}

export default function SyntaxMap({ sourceCode, targetCode, mappings }) {
    const [hoveredId, setHoveredId] = useState(null);
    const containerRef = useRef(null);
    const [arrowData, setArrowData] = useState([]);

    // Calculate arrow paths when mappings or code changes
    useEffect(() => {
        if (!containerRef.current || !mappings || mappings.length === 0) return;

        // Small delay to ensure DOM is painted
        const timeout = setTimeout(() => {
            const newArrowData = [];
            const containerRect = containerRef.current.getBoundingClientRect();

            mappings.forEach(m => {
                const sourceEls = containerRef.current.querySelectorAll(`[data-mapping-id="${m.id}"]`);
                // We might have multiple if naive replace hit multiple, just pick first source and last target (right pane)
                const sourceEl = Array.from(sourceEls).find(el => el.closest('.source-block'));
                const targetEl = Array.from(sourceEls).find(el => el.closest('.target-block'));

                if (sourceEl && targetEl) {
                    const sRect = sourceEl.getBoundingClientRect();
                    const tRect = targetEl.getBoundingClientRect();

                    // Calculate relative to container
                    const startX = sRect.right - containerRect.left;
                    const startY = sRect.top + sRect.height / 2 - containerRect.top;
                    const endX = tRect.left - containerRect.left;
                    const endY = tRect.top + tRect.height / 2 - containerRect.top;

                    // Cubic bezier control points (60px out)
                    const cp1X = startX + 60;
                    const cp1Y = startY;
                    const cp2X = endX - 60;
                    const cp2Y = endY;

                    const path = `M ${startX} ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${endX} ${endY}`;
                    const midX = (startX + endX) / 2;
                    const midY = (startY + endY) / 2;

                    newArrowData.push({
                        ...m,
                        path,
                        midX,
                        midY
                    });
                }
            });
            setArrowData(newArrowData);
        }, 100);

        return () => clearTimeout(timeout);
    }, [sourceCode, targetCode, mappings]);

    const srcHtml = highlightCode(sourceCode, mappings, true);
    const tgtHtml = highlightCode(targetCode, mappings, false);

    return (
        <div className="w-full flex flex-col gap-12">
            <div className="relative w-full flex gap-8 items-stretch" ref={containerRef}>

                {/* Source Code Block */}
                <div className="flex-1 bg-[#0a0a0a] border border-[#222222] rounded-[12px] p-6 source-block">
                    <div className="text-[#888888] text-[11px] uppercase tracking-[0.08em] mb-4">Source Language</div>
                    <pre
                        className="font-mono text-[13px] leading-[1.8] text-white whitespace-pre-wrap"
                        dangerouslySetInnerHTML={{ __html: srcHtml }}
                    />
                </div>

                {/* SVG Arrow Layer */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ overflow: 'visible' }}>
                    <defs>
                        <marker id="arrowhead-default" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                            <polygon points="0 0, 6 3, 0 6" fill="#444444" />
                        </marker>
                        <marker id="arrowhead-hover" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                            <polygon points="0 0, 6 3, 0 6" fill="#aaaaaa" />
                        </marker>
                    </defs>

                    <AnimatePresence>
                        {arrowData.map((arrow, i) => {
                            const isHovered = hoveredId === arrow.id;
                            return (
                                <g key={arrow.id} className="pointer-events-auto">
                                    <motion.path
                                        d={arrow.path}
                                        initial={{ strokeDasharray: 1000, strokeDashoffset: 1000 }}
                                        animate={{ strokeDashoffset: 0 }}
                                        transition={{ duration: 0.5, delay: i * 0.2, ease: "easeOut" }}
                                        fill="none"
                                        stroke={isHovered ? "#aaaaaa" : "#444444"}
                                        strokeWidth="1.5"
                                        markerEnd={isHovered ? "url(#arrowhead-hover)" : "url(#arrowhead-default)"}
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
                                                    initial={{ opacity: 0, y: 5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="bg-[#111111] border border-[#333333] text-white text-[12px] rounded-[4px] px-[10px] py-[6px] shadow-xl whitespace-nowrap flex flex-col items-center gap-1"
                                                >
                                                    <span>{arrow.explanation}</span>
                                                    <span className="text-[9px] uppercase tracking-wider text-[#888] border border-[#333] rounded px-1">{arrow.category}</span>
                                                </motion.div>
                                            </div>
                                        </foreignObject>
                                    )}
                                </g>
                            );
                        })}
                    </AnimatePresence>
                </svg>

                {/* Target Code Block */}
                <div className="flex-1 bg-[#0a0a0a] border border-[#222222] rounded-[12px] p-6 target-block">
                    <div className="text-[#888888] text-[11px] uppercase tracking-[0.08em] mb-4">Target Language</div>
                    <pre
                        className="font-mono text-[13px] leading-[1.8] text-white whitespace-pre-wrap"
                        dangerouslySetInnerHTML={{ __html: tgtHtml }}
                    />
                </div>
            </div>

            {/* Mapping Table */}
            {mappings && mappings.length > 0 && (
                <div className="flex flex-col border border-[#222222] rounded-[8px] bg-[#050505] overflow-hidden">
                    {mappings.map((m) => {
                        const isHovered = hoveredId === m.id;
                        return (
                            <div
                                key={m.id}
                                onMouseEnter={() => setHoveredId(m.id)}
                                onMouseLeave={() => setHoveredId(null)}
                                className={`flex items-center justify-between p-4 border-b border-[#222222] last:border-b-0 transition-colors duration-150 cursor-pointer ${isHovered ? 'bg-[#0d0d0d]' : 'bg-transparent'}`}
                            >
                                <div className="flex items-center gap-4 flex-1">
                                    <span className={`font-mono text-[13px] ${isHovered ? 'text-white' : 'text-[#ccc]'}`}>{m.sourceElement}</span>
                                    <span className="text-[#444]">&rarr;</span>
                                    <span className={`font-mono text-[13px] ${isHovered ? 'text-white' : 'text-[#ccc]'}`}>{m.targetElement}</span>
                                    <span className="text-[#333] mx-2">|</span>
                                    <span className="text-[#888888] text-[13px] truncate flex-1">{m.explanation}</span>
                                </div>
                                <div className="border border-white/20 text-[#888888] text-[11px] px-2 py-0.5 rounded-[4px] uppercase tracking-wide">
                                    {m.category}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Global styles for dynamic highlights */}
            <style dangerouslySetInnerHTML={{
                __html: `
        .mapping-token { position: relative; z-index: 20; }
        ${hoveredId ? `[data-mapping-id="${hoveredId}"] { text-shadow: 0 0 10px rgba(255,255,255,0.45); color: #fff; }` : ''}
      `}} />
        </div>
    );
}
