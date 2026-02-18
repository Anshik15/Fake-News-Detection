"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import NewsInput from "@/components/NewsInput";
import AnalysisResult from "@/components/AnalysisResult";
import { Sparkles, History, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function Home() {
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [history, setHistory] = useState<any[]>([]);
    const router = useRouter();

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        const savedHistory = localStorage.getItem("truthlens_history");
        if (savedHistory) {
            setHistory(JSON.parse(savedHistory));
        }
    }, [router]);

    const saveToHistory = (scanResult: any, input: string) => {
        const newItem = {
            id: Date.now(),
            input: input.substring(0, 50) + (input.length > 50 ? "..." : ""),
            prediction: scanResult.prediction,
            confidence: scanResult.confidence_score,
            timestamp: new Date().toLocaleString(),
            fullResult: scanResult
        };
        const updatedHistory = [newItem, ...history].slice(0, 5);
        setHistory(updatedHistory);
        localStorage.setItem("truthlens_history", JSON.stringify(updatedHistory));
    };

    const handleAnalyze = async (data: { text?: string; file?: File }) => {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            let response;
            const API_URL = "http://127.0.0.1:8000";

            if (data.file) {
                const formData = new FormData();
                formData.append("file", data.file);
                response = await fetch(`${API_URL}/predict/image`, {
                    method: "POST",
                    body: formData,
                });
            } else if (data.text) {
                response = await fetch(`${API_URL}/predict`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text: data.text }),
                });
            }

            if (!response?.ok) {
                const errData = await response?.json();
                throw new Error(errData?.detail || "Analysis service unavailable");
            }

            const jsonData = await response.json();
            setResult(jsonData);
            saveToHistory(jsonData, data.text || (data.file ? "Image Analysis" : "Unknown"));
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-16 space-y-6"
            >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-4 animate-float">
                    <Sparkles className="w-4 h-4" />
                    Powered by TruthLens Intelligence
                </div>
                <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight">
                    Verify the <span className="text-gradient">Unknown</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto dark:text-slate-400 font-medium leading-relaxed">
                    Protect yourself from misinformation. Our neural engine analyzes
                    linguistic patterns to detect fabrications with pinpoint accuracy.
                </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                {/* Left: Input & History */}
                <div className="lg:col-span-7 space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <NewsInput onAnalyze={handleAnalyze} isLoading={loading} />
                    </motion.div>

                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="p-4 glass-panel border-red-500/30 text-red-400 rounded-2xl flex items-center gap-3"
                            >
                                <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                                <span className="text-sm font-medium">{error}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* History Section */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="glass-panel rounded-3xl p-8"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <History className="w-5 h-5 text-indigo-500" />
                                Recent Intelligence Scans
                            </h3>
                            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">{history.length} Saved</span>
                        </div>

                        <div className="space-y-3">
                            {history.length > 0 ? history.map((item) => (
                                <div
                                    key={item.id}
                                    onClick={() => setResult(item.fullResult)}
                                    className="p-4 glass-card rounded-2xl flex items-center justify-between cursor-pointer group"
                                >
                                    <div className="flex flex-col gap-1 max-w-[70%]">
                                        <span className="text-sm font-semibold truncate group-hover:text-indigo-400 transition-colors">{item.input}</span>
                                        <span className="text-[10px] text-slate-500 font-medium uppercase tracking-tighter">{item.timestamp}</span>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${item.prediction === 'Fake' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'
                                        }`}>
                                        {item.prediction}
                                    </div>
                                </div>
                            )) : (
                                <div className="py-12 text-center text-slate-500 italic text-sm">
                                    No scans detected yet. Start by pasting an article above.
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>

                {/* Right: Results */}
                <div className="lg:col-span-5 sticky top-32">
                    <AnimatePresence mode="wait">
                        {result ? (
                            <motion.div
                                key="result"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                            >
                                <AnalysisResult result={result} />
                            </motion.div>
                        ) : (
                            <motion.div
                                key="placeholder"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="h-[600px] glass-panel rounded-3xl flex flex-col items-center justify-center p-12 text-center border-dashed border-indigo-500/20"
                            >
                                <div className="w-24 h-24 mb-6 rounded-3xl bg-indigo-500/5 flex items-center justify-center animate-float">
                                    <ShieldAlert className="w-12 h-12 text-indigo-500 opacity-20" />
                                </div>
                                <h4 className="text-xl font-bold mb-2">Awaiting Intelligence</h4>
                                <p className="text-slate-500 text-sm leading-relaxed">
                                    Neural analysis results will be projected here
                                    once content ingestion is complete.
                                </p>
                                <div className="mt-8 grid grid-cols-2 gap-3 w-full">
                                    <div className="p-3 rounded-xl bg-slate-500/5 border border-white/5 text-[10px] font-bold uppercase tracking-widest text-slate-500">Fast Analysis</div>
                                    <div className="p-3 rounded-xl bg-slate-500/5 border border-white/5 text-[10px] font-bold uppercase tracking-widest text-slate-500">Linguistic Check</div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
