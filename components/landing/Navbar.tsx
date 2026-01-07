"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Moon, Sun } from "lucide-react";
import { useCartStore } from "@/lib/cartStore";
import { useTheme } from "@/lib/themeContext";

export function Navbar() {
    const items = useCartStore((state) => state.items);
    const [mounted, setMounted] = useState(false);
    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <nav className="fixed top-0 w-full z-50 border-b border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-black/60 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2">
                    <div className="h-10 w-10 rounded-xl bg-black dark:bg-white flex items-center justify-center">
                        <span className="text-white dark:text-black font-bold text-2xl tracking-tighter">S</span>
                    </div>
                    <span className="text-2xl font-black text-black dark:text-white tracking-tighter">
                        STRIDO
                    </span>
                </Link>

                <div className="hidden md:flex items-center gap-10 text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-500">
                    <Link href="/" className="hover:text-black dark:hover:text-white transition-colors">Home</Link>
                    <Link href="/#shop" className="hover:text-black dark:hover:text-white transition-colors">Collection</Link>
                    <Link href="#features" className="hover:text-black dark:hover:text-white transition-colors">Eco-Tech</Link>
                </div>

                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        onClick={toggleTheme}
                        className="h-12 w-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-0 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all"
                    >
                        {mounted && (theme === "light" ? <Moon className="h-5 w-5 text-black" /> : <Sun className="h-5 w-5 text-white" />)}
                    </Button>
                    <Link href="/cart">
                        <Button variant="ghost" className="relative h-12 w-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-0 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all">
                            <ShoppingBag className="h-5 w-5 text-black dark:text-white" />
                            {mounted && items.length > 0 && (
                                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-black dark:bg-blue-500 flex items-center justify-center text-[10px] font-black text-white border-2 border-white dark:border-black">
                                    {items.length}
                                </span>
                            )}
                        </Button>
                    </Link>
                    <Link href="/login" className="hidden sm:block">
                        <Button className="h-12 px-6 rounded-2xl bg-black dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold text-xs uppercase tracking-widest transition-all">
                            Admin
                        </Button>
                    </Link>
                </div>
            </div>
        </nav>
    );
}
