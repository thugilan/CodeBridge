import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import { convertCodeStreaming, explainCode } from '../../lib/kimiApi';
import SplitEditor from './SplitEditor';
import ExplainDrawer from './ExplainDrawer';
import ArrowOverlay from './ArrowOverlay';

export default function TryTab() {
    const { sourceLang, targetLang } = useSessionStore();

    const [code, setCode] = useState('// Write or paste some code here...');
    const [convertedCode, setConvertedCode] = useState('');

    const [isSplit, setIsSplit] = useState(false);
    const [loadingConvert, setLoadingConvert] = useState(false);

    const [showDrawer, setShowDrawer] = useState(false);
    const [mappings, setMappings] = useState([]);
    const [loadingExplain, setLoadingExplain] = useState(false);

    const [output, setOutput] = useState('');
    const [loadingRun, setLoadingRun] = useState(false);

    // Editor specific language selection if user wants to override (optional per spec)
    const [activeExecuteLang, setActiveExecuteLang] = useState(sourceLang);
    const [backendOnline, setBackendOnline] = useState(false);

    // Initial check for backend
    useEffect(() => {
        const checkBackend = async () => {
            try {
                const res = await fetch('/api/execute/ping');
                if (res.ok) setBackendOnline(true);
            } catch (err) {
                setBackendOnline(false);
            }
        };
        checkBackend();
    }, []);

    const handleConvert = async () => {
        if (!code) return;
        setLoadingConvert(true);
        setConvertedCode('');
        setIsSplit(true);
        setActiveExecuteLang(targetLang);

        try {
            const stream = convertCodeStreaming(code, sourceLang, targetLang);
            let fullResult = '';
            for await (const chunk of stream) {
                fullResult += chunk;
                setConvertedCode(fullResult);
            }
        } catch (err) {
            console.error("Conversion failed:", err);
            setConvertedCode("// Error: AI failed to respond. Check console for details.");
        } finally {
            setLoadingConvert(false);
        }
    };

    const handleReset = () => {
        setIsSplit(false);
        setConvertedCode('');
        setShowDrawer(false);
        setOutput('');
        setActiveExecuteLang(sourceLang); // Switch back
    };

    const handleExplain = async () => {
        if (!isSplit || showDrawer || loadingExplain) return;
        setLoadingExplain(true);

        try {
            const result = await explainCode(code, convertedCode, sourceLang, targetLang);
            setMappings(result);
            setShowDrawer(true);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingExplain(false);
        }
    };

    const handleRun = async () => {
        if (loadingRun) return;
        setLoadingRun(true);
        setOutput('Executing code...');

        try {
            // Use activeExecuteLang which track the user's manual selection
            const codeToExecute = (isSplit && activeExecuteLang === targetLang) ? convertedCode : code;
            const lang = activeExecuteLang;

            // Map common language names to endpoint paths
            let endpoint = lang.toLowerCase();
            if (endpoint === 'java') endpoint = 'java';
            else if (endpoint === 'python') endpoint = 'python';
            else if (endpoint === 'jython') endpoint = 'jython';
            else endpoint = 'python'; // Fallback

            const response = await fetch(`/api/execute/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: codeToExecute })
            });

            if (!response.ok) throw new Error('Execution failed');

            const result = await response.json();
            if (result.error) {
                setOutput(`Error:\n${result.error}`);
            } else {
                setOutput(result.output || 'Code executed with no output.');
            }

        } catch (err) {
            console.error(err);
            setOutput(`Failed to communicate with backend. Ensure Spring Boot is running.`);
        } finally {
            setLoadingRun(false);
        }
    };

    return (
        <div className="w-full flex justify-center pb-0 overflow-hidden h-[calc(100vh-140px)] relative">
            <div className="w-full h-full flex flex-col px-[40px] max-w-[1400px]">

                {/* Loading Bar at Top of Editor Area */}
                <AnimatePresence>
                    {(loadingConvert || loadingExplain) && (
                        <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: [0, 0.4, 0.8, 0.95] }}
                            exit={{ scaleX: 1, opacity: 0 }}
                            transition={{ duration: 2, ease: "easeOut" }}
                            className="absolute top-0 left-[40px] right-[40px] h-[1px] bg-white z-50 origin-left"
                        />
                    )}
                </AnimatePresence>

                {/* Toolbar */}
                <div className="flex items-center justify-between py-[12px] border-b border-[#222222] min-h-[56px]">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${backendOnline ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]'} transition-colors`} />
                            <span className="text-[#555] text-[11px] uppercase tracking-widest font-medium">
                                {backendOnline ? 'Backend Online' : 'Backend Offline'}
                            </span>
                        </div>

                        <select
                            value={activeExecuteLang}
                            onChange={(e) => setActiveExecuteLang(e.target.value)}
                            className="bg-black border border-[#222222] text-white text-[13px] px-[12px] py-[8px] rounded-[6px] outline-none hover:border-[#444] transition-colors app-select"
                        >
                            <option value="Java">Java</option>
                            <option value="Python">Python</option>
                            <option value="Jython">Jython</option>
                        </select>

                        <AnimatePresence>
                            {isSplit && (
                                <motion.button
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    onClick={handleReset}
                                    className="text-[#555] text-[13px] hover:text-white transition-colors"
                                >
                                    Reset
                                </motion.button>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleConvert}
                            disabled={isSplit || loadingConvert}
                            className="px-[20px] py-[8px] border border-white text-white text-[13px] rounded-[6px] hover:bg-white hover:text-black transition-colors disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-white"
                        >
                            Convert
                        </button>
                        <button
                            onClick={handleExplain}
                            disabled={!isSplit || loadingExplain}
                            className="px-[20px] py-[8px] border border-white text-white text-[13px] rounded-[6px] hover:bg-white hover:text-black transition-colors disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-white"
                        >
                            Explain
                        </button>
                        <button
                            onClick={handleRun}
                            disabled={loadingRun || loadingConvert}
                            className="px-[20px] py-[8px] bg-white text-black text-[13px] rounded-[6px] hover:bg-transparent hover:text-white border border-white transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
                        >
                            {loadingRun ? 'Running...' : 'Run'}
                        </button>
                    </div>
                </div>

                {/* Editor Area */}
                <div className="relative flex-1 w-full flex bg-black overflow-hidden mt-0">
                    <SplitEditor
                        code={code}
                        setCode={setCode}
                        convertedCode={convertedCode}
                        isSplit={isSplit}
                        sourceLang={sourceLang}
                        targetLang={targetLang}
                    />

                    {/* Console / Output Area */}
                    <AnimatePresence>
                        {output && (
                            <motion.div
                                initial={{ y: "100%" }}
                                animate={{ y: 0 }}
                                exit={{ y: "100%" }}
                                className="absolute bottom-0 left-0 right-0 bg-[#0a0a0a] border-t border-[#222222] p-6 z-30 max-h-[30%] overflow-y-auto"
                            >
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-[#555] text-[11px] uppercase tracking-widest font-medium">Output</span>
                                    <button onClick={() => setOutput('')} className="text-[#555] hover:text-white text-[18px]">&times;</button>
                                </div>
                                <pre className="font-mono text-[13px] text-[#ccc] whitespace-pre-wrap leading-relaxed">
                                    {output}
                                </pre>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <ExplainDrawer
                    isOpen={showDrawer}
                    onClose={() => setShowDrawer(false)}
                    mappings={mappings}
                />

                {showDrawer && <ArrowOverlay mappings={mappings} />}
            </div>
        </div>
    );
}
