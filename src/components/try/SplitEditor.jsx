import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Editor } from '@monaco-editor/react';

export default function SplitEditor({
    code,
    setCode,
    convertedCode,
    isSplit,
    sourceLang,
    targetLang
}) {
    const containerRef = useRef(null);

    const getMonacoLang = (lang) => {
        if (!lang) return 'javascript';
        const l = lang.toLowerCase();
        if (l === 'c++') return 'cpp';
        if (l === 'jython') return 'python';
        return l;
    };

    const handleEditorDidMount = (editor, monaco) => {
        monaco.editor.defineTheme('codebridge-dark', {
            base: 'vs-dark',
            inherit: true,
            rules: [],
            colors: {
                'editor.background': '#000000',
                'editorGutter.background': '#000000',
                'editorLineNumber.foreground': '#333333',
                'editorCursor.foreground': '#ffffff',
            }
        });
        monaco.editor.setTheme('codebridge-dark');
    };

    const editorOptions = {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 14,
        lineHeight: 1.6,
        minimap: { enabled: false },
        scrollbar: {
            vertical: 'hidden',
            horizontal: 'hidden'
        },
        padding: { top: 24, bottom: 24 },
        renderLineHighlight: 'none',
        wordWrap: 'on'
    };

    return (
        <div className="relative w-full h-[calc(100vh-52px-48px-56px)] overflow-hidden" ref={containerRef}>

            {/* Left Pane (Original Code) */}
            <motion.div
                className="absolute top-0 bottom-0 left-0 bg-black flex flex-col"
                initial={false}
                animate={{
                    width: isSplit ? '50%' : '100%',
                }}
                transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
            >
                <AnimatePresence>
                    {isSplit && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="text-[#555] text-[11px] uppercase ml-12 pt-4 absolute top-0 z-10"
                        >
                            Original — {sourceLang}
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="flex-1 w-full h-full relative" id="left-editor-container">
                    <Editor
                        height="100%"
                        language={getMonacoLang(sourceLang)}
                        theme="codebridge-dark"
                        value={code}
                        onChange={(val) => setCode(val)}
                        options={{
                            ...editorOptions,
                            readOnly: isSplit
                        }}
                        onMount={handleEditorDidMount}
                    />
                </div>
            </motion.div>

            {/* Right Pane (Converted Code) */}
            <motion.div
                className="absolute top-0 bottom-0 right-0 bg-black flex flex-col border-l border-[#222222]"
                initial={false}
                animate={{
                    width: isSplit ? '50%' : '0%',
                    opacity: isSplit ? 1 : 0
                }}
                transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
                style={{ pointerEvents: isSplit ? 'auto' : 'none' }}
            >
                {isSplit && (
                    <div className="flex-1 w-full h-full relative flex flex-col">
                        <div className="text-[#555] text-[11px] uppercase ml-12 pt-4 absolute top-0 z-10">
                            Converted — {targetLang}
                        </div>
                        <div className="flex-1 w-full h-full relative" id="right-editor-container">
                            <Editor
                                height="100%"
                                language={getMonacoLang(targetLang)}
                                theme="codebridge-dark"
                                value={convertedCode}
                                options={{
                                    ...editorOptions,
                                    readOnly: true
                                }}
                                onMount={handleEditorDidMount}
                            />
                        </div>
                    </div>
                )}
            </motion.div>

            {/* Flash Line for Split Animation Effect */}
            <AnimatePresence>
                {isSplit && !convertedCode && (
                    <motion.div
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
                        className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-white z-20 transform -translate-x-1/2"
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
