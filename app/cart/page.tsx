"use client";

import { useCartStore } from "@/lib/cartStore";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import {
    Trash2,
    Minus,
    Plus,
    ShoppingBag,
    ArrowRight,
    Tag,
    Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

export default function CartPage() {
    const { items, removeFromCart, updateQuantity, total } = useCartStore();

    return (
        <div className="min-h-screen bg-black text-white selection:bg-blue-500/30">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-32">
                <div className="flex flex-col lg:flex-row gap-16">
                    {/* Items Column */}
                    <div className="flex-1 space-y-8">
                        <div>
                            <h1 className="text-5xl font-black tracking-tighter uppercase mb-2">Your Bag</h1>
                            <p className="text-zinc-500 text-lg">
                                {items.length === 0
                                    ? "Your shopping bag is empty."
                                    : `You have ${items.length} item(s) in your bag.`
                                }
                            </p>
                        </div>

                        {items.length === 0 ? (
                            <div className="py-20 flex flex-col items-center justify-center text-center space-y-6">
                                <div className="h-24 w-24 bg-zinc-900 rounded-full flex items-center justify-center border border-white/5 opacity-20">
                                    <ShoppingBag className="h-10 w-10" />
                                </div>
                                <Link href="/#shop">
                                    <Button className="bg-white text-black hover:bg-zinc-200 h-14 px-8 rounded-full font-bold">
                                        Browse Products
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {items.map((item) => (
                                    <div key={item.id} className="group relative flex flex-col sm:flex-row gap-6 p-6 bg-zinc-900 border border-white/5 rounded-3xl hover:border-white/10 transition-colors">
                                        <div className="h-32 w-32 sm:h-40 sm:w-40 bg-black rounded-2xl overflow-hidden shrink-0">
                                            {item.image_url ? (
                                                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="h-full w-full flex items-center justify-center opacity-10">
                                                    <ShoppingBag className="h-10 w-10" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 flex flex-col justify-between py-2">
                                            <div className="flex justify-between gap-4">
                                                <div>
                                                    <h3 className="text-2xl font-black tracking-tight">{item.name.toUpperCase()}</h3>
                                                    <p className="text-zinc-500 font-medium">Size {item.size} • {item.color}</p>
                                                </div>
                                                <span className="text-2xl font-black">${(item.price * item.quantity).toFixed(2)}</span>
                                            </div>

                                            <div className="flex items-center justify-between mt-8 sm:mt-0">
                                                <div className="flex items-center gap-4 bg-black/40 p-1.5 rounded-2xl border border-white/5">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, -1)}
                                                        className="h-8 w-8 rounded-xl bg-zinc-800 flex items-center justify-center hover:bg-zinc-700 transition-colors"
                                                    >
                                                        <Minus className="h-4 w-4" />
                                                    </button>
                                                    <span className="w-6 text-center font-bold font-mono">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, 1)}
                                                        className="h-8 w-8 rounded-xl bg-zinc-800 flex items-center justify-center hover:bg-zinc-700 transition-colors"
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="flex items-center gap-2 text-red-500/60 hover:text-red-500 transition-colors text-sm font-bold uppercase tracking-widest"
                                                >
                                                    <Trash2 className="h-4 w-4" /> Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Summary Column */}
                    {items.length > 0 && (
                        <div className="w-full lg:w-[400px] shrink-0">
                            <div className="bg-zinc-900 border border-white/5 rounded-[2.5rem] p-8 space-y-8 sticky top-32">
                                <h2 className="text-3xl font-black tracking-tight uppercase">Summary</h2>

                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-zinc-500 font-medium uppercase tracking-widest text-xs">Subtotal</span>
                                        <span className="font-bold text-xl">${total().toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-zinc-500 font-medium uppercase tracking-widest text-xs">Estimated Delivery</span>
                                        <span className="text-green-500 font-black text-xs uppercase">Free</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-zinc-500 font-medium uppercase tracking-widest text-xs">Estimated Tax</span>
                                        <span className="font-bold text-xl">$0.00</span>
                                    </div>
                                    <Separator className="bg-white/5" />
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-white font-black uppercase tracking-tighter text-2xl">Total</span>
                                        <span className="font-black text-3xl text-blue-500">${total().toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <Link href="/checkout">
                                        <Button className="w-full h-16 rounded-2xl bg-white text-black hover:bg-zinc-200 text-lg font-black uppercase tracking-tighter shadow-[0_20px_40px_-15px_rgba(255,255,255,0.2)]">
                                            Checkout <ArrowRight className="ml-2 h-6 w-6" />
                                        </Button>
                                    </Link>
                                    <div className="p-4 bg-white/5 rounded-2xl flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                                            <Shield className="h-5 w-5 text-blue-500" />
                                        </div>
                                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                                            Secure payments powered by Stripe & Strido Secure.
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4">
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Accepted Payments</h4>
                                    <div className="flex gap-4 opacity-30 grayscale hover:grayscale-0 transition-all cursor-not-allowed">
                                        <Tag className="h-6 w-6" />
                                        <ShoppingBag className="h-6 w-6" />
                                        <ArrowRight className="h-6 w-6" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
