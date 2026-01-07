import { Button } from "@/components/ui/button";
import { ArrowRight, ShoppingBag, Star, Zap } from "lucide-react";
import Link from "next/link";

export function Hero() {
    return (
        <section className="relative min-h-[90vh] flex items-center justify-center pt-20 overflow-hidden bg-[#F9FAFB] dark:bg-black">
            <div className="absolute inset-0 hero-glow opacity-0 dark:opacity-30" />
            <div className="container mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="text-left space-y-10 animate-in fade-in slide-in-from-left-8 duration-1000">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/5 dark:bg-blue-500/10 border border-black/5 dark:border-blue-500/20 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600 dark:text-blue-400">
                            <Star className="h-3 w-3 fill-zinc-600 dark:fill-blue-400" /> New Season Arrival
                        </div>

                        <h1 className="text-7xl md:text-9xl font-black tracking-tighter leading-[0.85] text-black dark:text-white">
                            STEP INTO <br />
                            <span className="text-zinc-400 dark:text-gradient">STYLE.</span>
                        </h1>

                        <p className="text-xl text-zinc-500 dark:text-zinc-400 max-w-lg leading-relaxed font-medium">
                            Experience the pinnacle of comfort and design. Discover our latest collection of premium footwear crafted for the modern individual.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center gap-5">
                            <Link href="/products" className="w-full sm:w-auto">
                                <Button size="lg" className="h-16 px-12 rounded-2xl bg-black dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 font-bold text-xs uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-black/10 dark:shadow-white/10 w-full">
                                    Shop Collection <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>
                            <Link href="/lookbook" className="w-full sm:w-auto">
                                <Button size="lg" variant="outline" className="h-16 px-12 rounded-2xl border-zinc-200 dark:border-white/10 bg-white dark:bg-white/5 text-black dark:text-white hover:bg-zinc-50 dark:hover:bg-white/10 transition-all font-bold text-xs uppercase tracking-widest w-full hover:scale-105 active:scale-95">
                                    View Lookbook
                                </Button>
                            </Link>
                        </div>

                        <div className="flex items-center gap-10 pt-10 border-t border-zinc-200 dark:border-white/5">
                            <div>
                                <p className="text-3xl font-black text-black dark:text-white">50+</p>
                                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest">Unique Designs</p>
                            </div>
                            <div className="h-10 w-px bg-zinc-200 dark:bg-white/10" />
                            <div>
                                <p className="text-3xl font-black text-black dark:text-white">12k+</p>
                                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest">Happy Runners</p>
                            </div>
                            <div className="h-10 w-px bg-zinc-200 dark:bg-white/10" />
                            <div>
                                <p className="text-3xl font-black text-black dark:text-white">4.9/5</p>
                                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-widest">Customer Rating</p>
                            </div>
                        </div>
                    </div>

                    <div className="relative hidden lg:block animate-in fade-in zoom-in duration-1000 delay-200">
                        <div className="relative z-10 aspect-square rounded-[4rem] overflow-hidden bg-white dark:bg-gradient-to-br dark:from-zinc-800 dark:to-black border border-zinc-100 dark:border-white/5 shadow-[0_64px_128px_-32px_rgba(0,0,0,0.1)] dark:shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-700 group">
                            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center group-hover:scale-110 transition-transform duration-1000 opacity-100 dark:opacity-80" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 dark:from-black via-transparent to-transparent" />
                            <div className="absolute bottom-12 left-12 right-12">
                                <div className="p-8 rounded-[2rem] bg-white/90 dark:bg-black/60 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-xl space-y-3">
                                    <p className="text-zinc-500 dark:text-blue-400 font-bold text-[10px] uppercase tracking-[0.2em]">Featured Model</p>
                                    <h3 className="text-3xl font-black text-black dark:text-white uppercase tracking-tighter">Strido Velocity X1</h3>
                                    <div className="flex items-center justify-between">
                                        <p className="text-black dark:text-zinc-400 font-black text-xl">$189.00</p>
                                        <div className="h-12 w-12 rounded-2xl bg-black dark:bg-blue-600 flex items-center justify-center shadow-lg shadow-black/20">
                                            <ShoppingBag className="h-6 w-6 text-white" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Decorative blobs */}
                        <div className="absolute -top-12 -right-12 h-64 w-64 bg-zinc-200/50 dark:bg-blue-600/20 rounded-full blur-3xl -z-10" />
                        <div className="absolute -bottom-12 -left-12 h-64 w-64 bg-zinc-100/50 dark:bg-purple-600/20 rounded-full blur-3xl -z-10" />
                    </div>
                </div>
            </div>
        </section>
    );
}
