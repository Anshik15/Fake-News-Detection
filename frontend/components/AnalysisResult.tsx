import React from "react";
import { motion } from "framer-motion";
import { ShieldAlert, CheckCircle2, Info, Share2, Download, AlertTriangle } from "lucide-react";

interface ResultProps {
    result: {
        prediction: string;
        confidence_score: number;
        class_probabilities: Record<string, number>;
        risk_level: string;
        explanation?: {
            summary: string;
            top_keywords: Array<{ word: string; score: number } | { token: string; score: number }>;
            token_scores?: Array<{ token: string; score: number }>;
        };
    };
}

export default function AnalysisResult({ result }: ResultProps) {
    const { prediction, confidence_score, risk_level, class_probabilities, explanation } = result;

    const isFake = ["Fake", "Satire", "Misleading", "Fabricated"].includes(prediction);
    const colorClass = isFake ? "text-red-500" : "text-green-500";
    const bgClass = isFake ? "bg-red-500/10" : "bg-green-500/10";

    return (
        <div className="space-y-8">
            {/* Verdict Card */}
            <div className="glass-panel rounded-3xl p-8 relative overflow-hidden group">
                <div className={`absolute top-0 right-0 w-32 h-32 ${bgClass} blur-3xl opacity-50 group-hover:opacity-100 transition-opacity`} />

                <div className="flex justify-between items-start mb-8">
                    <div>
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2 block">Intelligence Verdict</span>
                        <div className={`text-5xl font-black tracking-tighter ${colorClass}`}>
                            {prediction}
                        </div>
                    </div>
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border font-bold text-xs uppercase tracking-wider ${risk_level === 'Critical' ? 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/20' :
                            risk_level === 'High' ? 'bg-orange-500 text-white border-orange-500 shadow-lg shadow-orange-500/20' :
                                risk_level === 'Medium' ? 'bg-yellow-500 text-slate-900 border-yellow-500' :
                                    'bg-green-500 text-white border-green-500'
                        }`}>
                        {risk_level === 'Critical' && <AlertTriangle className="w-4 h-4" />}
                        {risk_level} Risk
                    </div>
                </div>

                {/* Modified Confidence Gauge */}
                <div className="mb-8">
                    <div className="flex justify-between text-sm font-bold mb-3">
                        <span className="text-slate-400">Analysis Confidence</span>
                        <span className={colorClass}>{(confidence_score * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-4 bg-slate-500/10 rounded-full overflow-hidden border border-white/5">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${confidence_score * 100}%` }}
                            transition={{ duration: 1.5, ease: "circOut" }}
                            className={`h-full relative ${isFake ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-green-500 to-emerald-500'}`}
                        >
                            <div className="absolute inset-0 bg-white/20 animate-pulse" />
                        </motion.div>
                    </div>
                </div>

                {/* Probability Grid */}
                <div className="grid grid-cols-2 gap-3">
                    {Object.entries(class_probabilities).map(([label, prob]) => (
                        <div key={label} className="glass-card rounded-2xl p-4 border border-white/5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">{label}</span>
                            <span className="text-lg font-black text-slate-200">{(prob * 100).toFixed(1)}%</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* AI Explanation Heatmap */}
            {explanation && (
                <div className="glass-panel rounded-3xl p-8">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-black flex items-center gap-2">
                            <Info className="w-5 h-5 text-indigo-500" />
                            Neural Rationale
                        </h3>
                        <div className="flex gap-2">
                            <button className="p-2 glass-card rounded-xl hover:text-indigo-400"><Share2 className="w-4 h-4" /></button>
                            <button className="p-2 glass-card rounded-xl hover:text-indigo-400"><Download className="w-4 h-4" /></button>
                        </div>
                    </div>

                    <div className="p-6 bg-slate-500/5 border-l-4 border-indigo-500 rounded-r-2xl mb-8">
                        <p className="text-slate-300 font-medium italic leading-relaxed">
                            "{explanation.summary}"
                        </p>
                    </div>

                    <div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">Signal Contributions</h4>
                        <div className="flex flex-wrap gap-2">
                            {explanation.top_keywords.map((item: any, idx) => {
                                const term = item.word || item.token;
                                const score = item.score;
                                const intensity = Math.min(Math.abs(score) * 10, 1);

                                return (
                                    <motion.span
                                        key={idx}
                                        whileHover={{ scale: 1.05 }}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${score > 0
                                                ? 'bg-red-500/10 text-red-400 border-red-500/20'
                                                : 'bg-green-500/10 text-green-400 border-green-500/20'
                                            }`}
                                        style={{
                                            boxShadow: score > 0
                                                ? `0 0 ${intensity * 10}px rgba(239, 68, 68, 0.1)`
                                                : `0 0 ${intensity * 10}px rgba(34, 197, 94, 0.1)`
                                        }}
                                        title={`Impact: ${(score * 100).toFixed(1)}%`}
                                    >
                                        {term}
                                    </motion.span>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Action Footer */}
            {!isFake && (
                <div className="p-6 glass-panel rounded-3xl border-green-500/20 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                        <h4 className="font-bold text-green-500">Verified Authentic</h4>
                        <p className="text-xs text-slate-500 font-medium">This content matches patterns of verified journalism.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
