"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Lock, User, ShieldCheck, ArrowRight, Chrome, Mail, Sparkles, Fingerprint, Globe, Zap, Database, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

const features = [
    {
        icon: Globe,
        title: "Global Intelligence",
        desc: "Access a massive database of verified cross-referenced sources."
    },
    {
        icon: Zap,
        title: "Real-time Analysis",
        desc: "Instant detection with ultra-low latency processing nodes."
    },
    {
        icon: Database,
        title: "Explainable AI",
        desc: "Transparent scoring with clear evidence highlighting."
    }
];

// Floating Particle Component
const Particle = ({ delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{
            opacity: [0, 0.3, 0],
            scale: [0, 1.5, 0],
            y: [0, -100]
        }}
        transition={{
            duration: 4,
            repeat: Infinity,
            delay,
            ease: "easeInOut"
        }}
        className="absolute w-1 h-1 bg-indigo-500 rounded-full blur-[1px]"
        style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`
        }}
    />
);

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    // Mouse Tracking for Glow
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springX = useSpring(mouseX, { stiffness: 100, damping: 30 });
    const springY = useSpring(mouseY, { stiffness: 100, damping: 30 });

    const handleMouseMove = (e: React.MouseEvent) => {
        const { clientX, clientY } = e;
        mouseX.set(clientX);
        mouseY.set(clientY);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        if (!isLogin && password !== confirmPassword) {
            setError("Access codes do not match.");
            setIsLoading(false);
            return;
        }

        const endpoint = isLogin ? "/auth/login" : "/auth/register";

        try {
            const response = await fetch(`http://127.0.0.1:8000${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Authentication failed.");
            }

            if (isLogin) {
                localStorage.setItem("token", data.access_token);
                localStorage.setItem("username", username);
                router.push("/");
            } else {
                setIsLogin(true);
                setPassword("");
                setConfirmPassword("");
                setError("Clearance granted. Please authenticate to continue.");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div
            onMouseMove={handleMouseMove}
            className="min-h-screen flex flex-col md:flex-row bg-[#02040a] relative overflow-hidden cursor-default"
        >
            {/* Cinematic Noise Overlay */}
            <div className="noise-overlay" />

            {/* Dynamic Interactive Glow */}
            <motion.div
                className="pointer-events-none fixed inset-0 z-0"
                style={{
                    background: useTransform(
                        [springX, springY],
                        ([x, y]) => `radial-gradient(600px circle at ${x}px ${y}px, rgba(99, 102, 241, 0.08), transparent 80%)`
                    )
                }}
            />

            {/* Background Particles */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                {[...Array(20)].map((_, i) => (
                    <Particle key={i} delay={i * 0.2} />
                ))}
            </div>

            {/* Background Mesh */}
            <div className="mesh-gradient opacity-30 fixed inset-0 pointer-events-none" />

            {/* Left Section: Branding & Features */}
            <div className="hidden md:flex flex-1 flex-col justify-between p-16 relative z-10 border-r border-white/5 bg-slate-950/40 backdrop-blur-xl">
                <div>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3 mb-20"
                    >
                        <motion.div
                            animate={{
                                boxShadow: ["0 0 20px rgba(79,70,229,0.1)", "0 0 30px rgba(79,70,229,0.3)", "0 0 20px rgba(79,70,229,0.1)"]
                            }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl"
                        >
                            <ShieldCheck className="text-white w-7 h-7" />
                        </motion.div>
                        <span className="text-3xl font-black text-white tracking-tighter">TruthLens<span className="text-indigo-500">AI</span></span>
                    </motion.div>

                    <div className="max-w-xl">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        >
                            <h1 className="text-6xl font-black text-white leading-[0.9] tracking-tighter mb-6">
                                Verifying <br />
                                <span className="text-gradient drop-shadow-[0_0_20px_rgba(99,102,241,0.2)]">The Truth</span> <br />
                                In Real-Time.
                            </h1>
                            <p className="text-slate-400 text-lg font-medium mb-10 leading-relaxed max-w-md">
                                Experience the next generation of content integrity with our explainable AI engine.
                            </p>
                        </motion.div>

                        <div className="grid gap-4">
                            {features.map((f, i) => (
                                <motion.div
                                    key={f.title}
                                    initial={{ opacity: 0, x: -30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
                                    whileHover={{ x: 8, scale: 1.01 }}
                                    className="feature-card group cursor-pointer relative overflow-hidden py-4 px-5"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="flex gap-4 relative z-10">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/10 group-hover:border-indigo-500/30 transition-all">
                                            <f.icon className="w-5 h-5 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
                                        </div>
                                        <div>
                                            <h3 className="text-white font-black text-base mb-0.5 transition-colors group-hover:text-indigo-200">{f.title}</h3>
                                            <p className="text-slate-500 text-[13px] font-medium leading-tight">{f.desc}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="flex justify-between items-center text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] pt-8 border-t border-white/5"
                >
                    <span className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Intelligence Grid Online
                    </span>
                    <div className="flex gap-6">
                        <a href="#" className="hover:text-indigo-400 transition-colors">Safety Center</a>
                        <a href="#" className="hover:text-indigo-400 transition-colors">Privacy</a>
                    </div>
                </motion.div>
            </div>

            {/* Right Section: Auth Form */}
            <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-10 relative z-20">
                <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="w-full max-w-md"
                >
                    <div className="glass-panel rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden shadow-[0_50px_120px_rgba(0,0,0,0.6)] border border-white/5">
                        {/* Internal Glow for Form */}
                        <div className="absolute -top-24 -right-24 w-60 h-60 bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none" />

                        <div className="relative z-10">
                            <div className="text-center mb-8">
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase tracking-[0.2em] mb-6 cursor-default"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    Protocol Alpha 2.6
                                </motion.div>
                                <h2 className="text-3xl font-black text-white tracking-tighter mb-3 leading-tight">
                                    {isLogin ? "Authenticate" : "Register Node"}
                                </h2>
                                <p className="text-slate-400 font-medium text-sm">
                                    {isLogin ? "Synchronize your digital identity." : "Provision new access credentials."}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-3">
                                    <div className="relative group">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-all duration-300 z-10">
                                            <User className="w-4.5 h-4.5" />
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="TruthID"
                                            className="w-full bg-slate-900/60 border border-white/5 rounded-2xl py-5 pl-14 pr-6 outline-none hover:bg-slate-900/80 focus:border-indigo-500/50 focus:ring-8 focus:ring-indigo-500/5 transition-all text-white placeholder:text-slate-600 font-bold text-sm"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="relative group">
                                        <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-all duration-300 z-10">
                                            <Lock className="w-4.5 h-4.5" />
                                        </div>
                                        <input
                                            type="password"
                                            placeholder="Security Token"
                                            className="w-full bg-slate-900/60 border border-white/5 rounded-2xl py-5 pl-14 pr-6 outline-none hover:bg-slate-900/80 focus:border-indigo-500/50 focus:ring-8 focus:ring-indigo-500/5 transition-all text-white placeholder:text-slate-600 font-bold text-sm"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <AnimatePresence>
                                        {!isLogin && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0, y: -20 }}
                                                animate={{ opacity: 1, height: "auto", y: 0 }}
                                                exit={{ opacity: 0, height: 0, y: -20 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="relative group pt-1">
                                                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-all duration-300 z-10">
                                                        <Fingerprint className="w-4.5 h-4.5" />
                                                    </div>
                                                    <input
                                                        type="password"
                                                        placeholder="Verify Security Token"
                                                        className="w-full bg-slate-900/60 border border-white/5 rounded-2xl py-5 pl-14 pr-6 outline-none hover:bg-slate-900/80 focus:border-indigo-500/50 focus:ring-8 focus:ring-indigo-500/5 transition-all text-white placeholder:text-slate-600 font-bold text-sm"
                                                        value={confirmPassword}
                                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                                        required={!isLogin}
                                                    />
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className={`p-3.5 rounded-xl text-center text-[11px] font-black border backdrop-blur-md ${error.includes("granted") ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-rose-500/10 border-rose-500/20 text-rose-400"}`}
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                <motion.button
                                    whileHover={{ scale: 1.02, y: -1 }}
                                    whileTap={{ scale: 0.99, y: 0 }}
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full py-5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-lg rounded-2xl transition-all flex items-center justify-center gap-3 group shadow-2xl shadow-indigo-600/30 relative overflow-hidden"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    {isLoading ? "Synchronizing..." : isLogin ? "Initiate Link" : "Activate Node"}
                                    {!isLoading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                                </motion.button>
                            </form>

                            <div className="mt-8 text-center">
                                <button
                                    onClick={() => {
                                        setIsLogin(!isLogin);
                                        setError("");
                                    }}
                                    className="text-slate-500 hover:text-white transition-all font-bold text-[13px] group"
                                >
                                    {isLogin ? "No active node clearance?" : "System identity existing?"}
                                    <span className="text-indigo-400 ml-2 font-black underline decoration-indigo-500/30 underline-offset-4 group-hover:text-indigo-300 group-hover:decoration-indigo-500 transition-all">
                                        {isLogin ? "Apply for Access" : "Sign In"}
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
