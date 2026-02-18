import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Type, Image as ImageIcon, Upload, X, Zap } from "lucide-react";

interface NewsInputProps {
    onAnalyze: (data: { text?: string; file?: File }) => void;
    isLoading: boolean;
}

export default function NewsInput({ onAnalyze, isLoading }: NewsInputProps) {
    const [text, setText] = useState("");
    const [activeTab, setActiveTab] = useState<"text" | "image">("text");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (activeTab === "text" && text.trim()) {
            onAnalyze({ text });
        } else if (activeTab === "image" && selectedFile) {
            onAnalyze({ file: selectedFile });
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    return (
        <div className="glass-panel rounded-3xl overflow-hidden">
            <div className="flex p-2 gap-2 bg-slate-500/5 backdrop-blur-md">
                <button
                    onClick={() => setActiveTab("text")}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === "text"
                            ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30"
                            : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                        }`}
                >
                    <Type className="w-4 h-4" />
                    Text Ingestion
                </button>
                <button
                    onClick={() => setActiveTab("image")}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === "image"
                            ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/30"
                            : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                        }`}
                >
                    <ImageIcon className="w-4 h-4" />
                    Image OCR
                </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <AnimatePresence mode="wait">
                    {activeTab === "text" ? (
                        <motion.div
                            key="text-input"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                        >
                            <textarea
                                className="w-full h-80 p-6 rounded-2xl bg-slate-500/5 border border-white/5 focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 outline-none resize-none transition-all placeholder:text-slate-600 text-slate-200 font-medium leading-relaxed"
                                placeholder="Paste the intelligence report or news article here for verification..."
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                            />
                            <div className="flex justify-between items-center mt-4">
                                <div className="flex gap-2">
                                    <span className="px-2 py-1 rounded-md bg-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-widest border border-white/5">
                                        {text.split(/\s+/).filter(Boolean).length} Words
                                    </span>
                                    <span className="px-2 py-1 rounded-md bg-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-widest border border-white/5">
                                        NLP V.2.1
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="image-input"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            className="h-80 relative group"
                        >
                            {!preview ? (
                                <div className="h-full border-2 border-dashed border-white/5 rounded-2xl bg-white/5 flex flex-col items-center justify-center transition-all group-hover:border-indigo-500/30 group-hover:bg-indigo-500/5">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <Upload className="w-8 h-8 text-indigo-500" />
                                    </div>
                                    <p className="font-bold text-slate-300">Drop Intelligence Image</p>
                                    <p className="text-xs text-slate-500 mt-2 font-medium">Supports JPG, PNG with high legibility</p>
                                </div>
                            ) : (
                                <div className="h-full p-2 relative">
                                    <img
                                        src={preview}
                                        alt="Preview"
                                        className="w-full h-full object-cover rounded-2xl brightness-75 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => { setPreview(null); setSelectedFile(null); }}
                                        className="absolute top-6 right-6 p-2 bg-red-500 text-white rounded-xl shadow-xl hover:scale-110 transition-transform"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                    <div className="absolute bottom-6 left-6 right-6 p-4 glass-card rounded-xl">
                                        <p className="text-xs font-bold text-white uppercase tracking-widest truncate">{selectedFile?.name}</p>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                <button
                    type="submit"
                    disabled={isLoading || (activeTab === 'text' ? !text.trim() : !selectedFile)}
                    className="w-full relative group overflow-hidden py-5 px-8 rounded-2xl bg-indigo-500 text-white font-black text-lg uppercase tracking-widest shadow-2xl shadow-indigo-500/40 disabled:opacity-30 disabled:grayscale transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative flex items-center justify-center gap-3">
                        {isLoading ? (
                            <svg className="animate-spin h-6 w-6 text-white" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                        ) : <Zap className="w-6 h-6 fill-current" />}
                        {isLoading ? "Analyzing..." : "Analyze Veracity"}
                    </div>
                </button>
            </form>
        </div>
    );
}
