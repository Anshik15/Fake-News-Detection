"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Shield, LogOut, User, Menu, X, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [username, setUsername] = useState<string | null>(null);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);

        // Initial load
        const storedUser = localStorage.getItem("username");
        setUsername(storedUser);

        // Listen for storage changes (for login/logout)
        const handleStorageChange = () => {
            setUsername(localStorage.getItem("username"));
        };
        window.addEventListener("storage", handleStorageChange);

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("storage", handleStorageChange);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        setUsername(null);
        router.push("/login");
    };

    if (pathname === "/login") return null;

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${isScrolled
                ? "py-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 shadow-lg"
                : "py-6 bg-transparent"
                }`}
        >
            <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:rotate-6 transition-transform">
                        <Shield className="text-white w-6 h-6" />
                    </div>
                    <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                        Truth<span className="text-indigo-500">Lens</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-8">
                    <Link href="/" className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors">Intelligence</Link>
                    <Link href="#" className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors">Methods</Link>
                    <Link href="#" className="text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-500 transition-colors">Reports</Link>
                </div>

                {/* Auth Section */}
                <div className="hidden md:flex items-center gap-4">
                    {username ? (
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full">
                                <div className="w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center">
                                    <User className="text-white w-4 h-4" />
                                </div>
                                <span className="text-sm font-bold text-slate-900 dark:text-white">{username}</span>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="p-2 text-slate-500 hover:text-red-500 transition-colors rounded-xl hover:bg-red-500/10"
                                title="Terminate Session"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-sm rounded-full shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                        >
                            Initialize Access
                        </Link>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button
                    className="md:hidden p-2 text-slate-600 dark:text-slate-300"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-white/10 overflow-hidden"
                    >
                        <div className="px-6 py-8 space-y-4">
                            <Link href="/" className="block text-lg font-bold">Intelligence</Link>
                            <Link href="#" className="block text-lg font-bold">Methods</Link>
                            <Link href="#" className="block text-lg font-bold">Reports</Link>
                            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/5">
                                {username ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <User className="text-indigo-500 w-5 h-5" />
                                            <span className="font-bold">{username}</span>
                                        </div>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full py-4 bg-red-500/10 text-red-500 font-bold rounded-2xl"
                                        >
                                            Terminate Session
                                        </button>
                                    </div>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="block w-full py-4 bg-indigo-500 text-white text-center font-bold rounded-2xl"
                                    >
                                        Initialize Access
                                    </Link>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
