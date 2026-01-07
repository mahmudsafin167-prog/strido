import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const lookbookImages = [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?q=80&w=2012&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=2012&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1560769629-975ec94e6a86?q=80&w=1964&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=1974&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=1964&auto=format&fit=crop",
];

export default function LookbookPage() {
    return (
        <div className="min-h-screen bg-background text-foreground animate-in fade-in duration-500">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-40">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-24">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/5 dark:bg-purple-500/10 border border-black/5 dark:border-purple-500/20 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600 dark:text-purple-400">
                            Visual Archive
                        </div>
                        <h1 className="text-5xl md:text-8xl font-black tracking-tighter uppercase text-black dark:text-white">
                            The <span className="text-zinc-400 dark:text-purple-500">Lookbook.</span>
                        </h1>
                    </div>
                    <Link href="/products">
                        <Button size="lg" className="rounded-full px-8 h-14 bg-black dark:bg-white text-white dark:text-black font-bold uppercase tracking-widest hover:scale-105 transition-transform">
                            Shop The Styles <ArrowUpRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </div>

                <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
                    {lookbookImages.map((src, i) => (
                        <div key={i} className="relative group overflow-hidden rounded-[2rem] break-inside-avoid shadow-sm hover:shadow-xl transition-all duration-500">
                            <img
                                src={src}
                                alt={`Lookbook ${i + 1}`}
                                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-1000"
                            />
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <Link href="/products" className="bg-white/90 backdrop-blur-md text-black px-6 py-3 rounded-full font-bold text-xs uppercase tracking-widest hover:scale-110 transition-transform">
                                    View Product
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            <Footer />
        </div>
    );
}
