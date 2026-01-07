"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    ChevronLeft,
    ShoppingBag,
    ShieldCheck,
    Truck,
    RotateCcw,
    Check,
    Package,
    Heart,
    Share2,
    Star,
    Zap
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ProductVariant } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { useCartStore } from "@/lib/cartStore";
import Link from "next/link";

export default function ProductDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [product, setProduct] = useState<ProductVariant | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState<number | null>(null);
    const [adding, setAdding] = useState(false);
    const addToCart = useCartStore((state) => state.addToCart);

    const variantId = params.id as string;

    useEffect(() => {
        async function fetchProduct() {
            setLoading(true);
            try {
                // Use -- as delimiter to safely handle UUIDs
                const [modelId, colorName] = variantId.split('--');

                if (!modelId || !colorName) {
                    setLoading(false);
                    return;
                }

                const { data: models, error } = await supabase
                    .from("models")
                    .select(`
                        id,
                        name,
                        brand,
                        sale_price,
                        colors (
                            color_name,
                            image_url,
                            sizes (
                                id,
                                size_value,
                                stock_quantity
                            )
                        )
                    `)
                    .eq('id', modelId);

                if (error) {
                    console.error("Error fetching product details:", error);
                    setLoading(false);
                    return;
                }

                if (models && models.length > 0) {
                    const model = models[0];
                    const color = model.colors?.find((c: any) => c.color_name === colorName);

                    if (color) {
                        const sizes = (color.sizes || [])
                            // Include all sizes for the UI, but we'll disable 0 stock ones
                            .map((s: any) => ({
                                size_id: s.id,
                                size: s.size_value,
                                stock: s.stock_quantity
                            }))
                            .sort((a: any, b: any) => a.size - b.size);

                        setProduct({
                            id: variantId,
                            model_id: Number(modelId),
                            name: model.name,
                            brand: model.brand,
                            price: model.sale_price,
                            color: color.color_name,
                            image_url: color.image_url,
                            sizes: sizes
                        });
                    }
                }
            } catch (err) {
                console.error("Unexpected error in fetchProduct:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchProduct();
    }, [variantId]);

    const handleAddToCart = (directCheckout = false) => {
        if (!product || !selectedSize) return;
        const sizeObj = product.sizes.find(s => s.size === selectedSize);
        if (!sizeObj || sizeObj.stock === 0) return;

        setAdding(true);
        addToCart({
            id: sizeObj.size_id.toString(),
            size_id: sizeObj.size_id,
            model_id: product.model_id,
            name: product.name,
            brand: product.brand,
            price: product.price,
            color: product.color,
            size: selectedSize,
            maxStock: sizeObj.stock,
            image_url: product.image_url
        });

        setTimeout(() => {
            setAdding(false);
            router.push(directCheckout ? '/checkout' : '/cart');
        }, 800);
    };

    // ... inside ProductDetailPage

    // 1. Loading State
    if (loading) {
        return (
            <div className="min-h-screen bg-white dark:bg-zinc-950 flex items-center justify-center">
                <div className="flex flex-col items-center gap-6">
                    <div className="h-16 w-16 border-2 border-black dark:border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-zinc-400 dark:text-zinc-500 font-bold text-[10px] uppercase tracking-[0.2em] animate-pulse">Authenticating Style...</p>
                </div>
            </div>
        );
    }

    // 2. Not Found State
    if (!product) {
        return (
            <div className="min-h-screen bg-[#F9FAFB] dark:bg-zinc-950 flex flex-col items-center justify-center text-black dark:text-white p-6 space-y-10">
                <div className="h-32 w-32 bg-white dark:bg-zinc-900 rounded-[2.5rem] flex items-center justify-center border border-zinc-100 dark:border-white/5 shadow-sm">
                    <Package className="h-16 w-16 text-zinc-200 dark:text-zinc-700" />
                </div>
                <div className="text-center space-y-3">
                    <h1 className="text-5xl font-black tracking-tighter uppercase text-black dark:text-white">Product Not Found</h1>
                    <p className="text-zinc-500 font-medium">The collection you are looking for has moved or sold out.</p>
                </div>
                <Link href="/#shop">
                    <Button size="lg" className="h-16 px-10 rounded-2xl bg-black dark:bg-blue-600 text-white font-bold uppercase tracking-widest shadow-xl shadow-black/10 dark:shadow-blue-900/20 transition-all hover:scale-105 active:scale-95">Return to Shop</Button>
                </Link>
            </div>
        );
    }

    const currentSizeStock = product.sizes.find(s => s.size === selectedSize)?.stock || 0;

    return (
        <div className="min-h-screen bg-[#F9FAFB] dark:bg-zinc-950 text-black dark:text-white transition-colors duration-300">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-40">
                <Link href="/#shop" className="inline-flex items-center gap-4 text-zinc-400 hover:text-black dark:hover:text-blue-400 transition-all mb-16 group">
                    <div className="h-12 w-12 rounded-2xl bg-white dark:bg-zinc-900 flex items-center justify-center border border-zinc-100 dark:border-white/5 shadow-sm group-hover:border-zinc-300 dark:group-hover:border-blue-500/50">
                        <ChevronLeft className="h-5 w-5" />
                    </div>
                    <span className="font-bold text-[10px] uppercase tracking-[0.2em]">Back to Collection</span>
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">
                    {/* Visual Column */}
                    <div className="space-y-8">
                        <div className="aspect-[4/5] rounded-[3.5rem] overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 relative group shadow-sm">
                            {product.image_url ? (
                                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center opacity-5 dark:opacity-20">
                                    <Package className="h-40 w-40" />
                                </div>
                            )}

                            {/* Action Floating Buttons */}
                            <div className="absolute top-8 right-8 flex flex-col gap-4">
                                <button className="h-14 w-14 rounded-2xl bg-white/90 dark:bg-black/60 backdrop-blur-md border border-zinc-100 dark:border-white/10 flex items-center justify-center text-zinc-400 dark:text-zinc-500 hover:text-black dark:hover:text-white transition-all shadow-lg shadow-black/5">
                                    <Heart className="h-6 w-6" />
                                </button>
                                <button className="h-14 w-14 rounded-2xl bg-white/90 dark:bg-black/60 backdrop-blur-md border border-zinc-100 dark:border-white/10 flex items-center justify-center text-zinc-400 dark:text-zinc-500 hover:text-black dark:hover:text-white transition-all shadow-lg shadow-black/5">
                                    <Share2 className="h-6 w-6" />
                                </button>
                            </div>
                        </div>

                        {/* Thumbnail Gallery (Mock) */}
                        <div className="grid grid-cols-4 gap-6">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className={`aspect-square rounded-3xl border-2 transition-all cursor-pointer overflow-hidden ${i === 1 ? 'border-black dark:border-blue-500' : 'border-zinc-100 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/20'}`}>
                                    {product.image_url ? (
                                        <img src={product.image_url} alt="" className={`w-full h-full object-cover ${i === 1 ? 'opacity-100' : 'opacity-40 hover:opacity-100 transition-opacity'}`} />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-zinc-50 dark:bg-zinc-900 opacity-10">
                                            <Package className="h-10 w-10" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Information Column */}
                    <div className="flex flex-col justify-center">
                        <div className="mb-14 space-y-6">
                            <div className="flex items-center gap-4">
                                <Badge variant="outline" className="bg-black/5 dark:bg-white/5 text-zinc-500 dark:text-zinc-400 border-none px-5 py-2 uppercase tracking-[0.2em] text-[10px] font-bold">
                                    {product.brand}
                                </Badge>
                                <div className="flex items-center gap-1.5 text-zinc-900 dark:text-white">
                                    <Star className="h-3.5 w-3.5 fill-current text-black dark:text-blue-400" />
                                    <Star className="h-3.5 w-3.5 fill-current text-black dark:text-blue-400" />
                                    <Star className="h-3.5 w-3.5 fill-current text-black dark:text-blue-400" />
                                    <Star className="h-3.5 w-3.5 fill-current text-black dark:text-blue-400" />
                                    <Star className="h-3.5 w-3.5 fill-current text-black dark:text-blue-400" />
                                    <span className="text-[10px] text-zinc-400 font-bold ml-2">(128 Reviews)</span>
                                </div>
                            </div>

                            <h1 className="text-7xl xl:text-8xl font-black tracking-tighter leading-[0.85] uppercase text-black dark:text-white">
                                {product.name}
                            </h1>

                            <div className="flex items-end gap-6 pt-4">
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.2em] mb-2">Current Price</span>
                                    <span className="text-6xl font-black text-black dark:text-white tracking-tighter">${product.price}</span>
                                </div>
                                <div className="flex flex-col pb-2">
                                    <span className="text-lg text-zinc-300 dark:text-zinc-600 line-through font-bold decoration-zinc-400 decoration-2">${(product.price * 1.25).toFixed(0)}</span>
                                    <span className="text-[10px] text-black dark:text-blue-400 font-bold uppercase tracking-[0.2em] mt-1">Sale 20% OFF</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-12">
                            {/* Color Selection */}
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em]">Colorway</h4>
                                    <span className="text-xs font-bold text-black dark:text-white uppercase">{product.color}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full border-2 border-black dark:border-blue-500 p-1.5 shadow-lg shadow-black/5 transition-transform hover:scale-110">
                                        <div className="h-full w-full rounded-full border border-zinc-100 dark:border-white/10" style={{ backgroundColor: product.color.toLowerCase() }} />
                                    </div>
                                    <div className="h-12 w-12 rounded-full border border-zinc-100 dark:border-white/10 bg-zinc-200/20 flex items-center justify-center opacity-30 cursor-not-allowed">
                                        <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                                    </div>
                                </div>
                            </div>

                            {/* Size Selection */}
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.2em]">Select Size (US)</h4>
                                    <button className="text-[10px] font-bold text-black dark:text-white uppercase tracking-[0.2em] hover:underline decoration-2">Size Guide</button>
                                </div>
                                <div className="grid grid-cols-4 sm:grid-cols-5 gap-4">
                                    {product.sizes.map((s) => (
                                        <button
                                            key={s.size_id}
                                            onClick={() => setSelectedSize(s.size)}
                                            className={`
                                                relative h-16 rounded-2xl text-xs font-bold transition-all border flex flex-col items-center justify-center
                                                ${selectedSize === s.size
                                                    ? 'bg-black dark:bg-blue-600 border-black dark:border-blue-600 text-white shadow-[0_16px_32px_-8px_rgba(0,0,0,0.3)] scale-105'
                                                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-white/10 text-zinc-500 hover:border-zinc-400 dark:hover:border-blue-500/50 hover:text-black dark:hover:text-white'
                                                }
                                                ${s.stock === 0 ? 'opacity-30 cursor-not-allowed border-dashed grayscale' : ''}
                                            `}
                                            disabled={s.stock === 0}
                                        >
                                            {s.size}
                                            {s.stock === 0 && (
                                                <span className="absolute -top-2 -right-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[8px] px-2 py-1 rounded-lg font-bold">OUT</span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Buy Actions */}
                            <div className="space-y-5 pt-12 border-t border-zinc-100 dark:border-white/5">
                                <Button
                                    className={`
                                        w-full h-20 rounded-3xl text-xs font-bold transition-all uppercase tracking-[0.2em] relative overflow-hidden group shadow-2xl shadow-black/10 dark:shadow-blue-900/10
                                        ${adding
                                            ? 'bg-green-600 hover:bg-green-600'
                                            : 'bg-black dark:bg-blue-600 text-white hover:bg-zinc-800 dark:hover:bg-blue-500'
                                        }
                                    `}
                                    disabled={!selectedSize || adding || currentSizeStock === 0}
                                    onClick={() => handleAddToCart(true)}
                                >
                                    {adding ? (
                                        <div className="flex items-center gap-4">
                                            <Check className="h-5 w-5" /> Processing...
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-4">
                                            <Zap className="h-5 w-5 fill-current" /> Express Checkout
                                        </div>
                                    )}
                                </Button>

                                <Button
                                    variant="outline"
                                    className="w-full h-18 rounded-3xl text-xs font-bold bg-white dark:bg-transparent border-zinc-200 dark:border-white/20 text-black dark:text-white hover:bg-zinc-50 dark:hover:bg-white/5 transition-all uppercase tracking-[0.2em]"
                                    disabled={!selectedSize || adding || currentSizeStock === 0}
                                    onClick={() => handleAddToCart(false)}
                                >
                                    <ShoppingBag className="h-5 w-5 mr-4" /> Add to Shopping Bag
                                </Button>

                                {!selectedSize && (
                                    <p className="text-center text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] animate-pulse">
                                        Select your size to finalize order
                                    </p>
                                )}
                            </div>

                            {/* Value Props */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16">
                                <div className="flex flex-col items-center text-center gap-4 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 shadow-sm">
                                    <div className="h-12 w-12 rounded-2xl bg-zinc-50 dark:bg-white/5 flex items-center justify-center shrink-0">
                                        <ShieldCheck className="h-6 w-6 text-black dark:text-white" />
                                    </div>
                                    <div className="space-y-1">
                                        <h5 className="text-[10px] font-bold text-black dark:text-white uppercase tracking-[0.2em]">Verified</h5>
                                        <p className="text-[9px] text-zinc-400 leading-tight">100% Authentic Quality</p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-center text-center gap-4 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 shadow-sm">
                                    <div className="h-12 w-12 rounded-2xl bg-zinc-50 dark:bg-white/5 flex items-center justify-center shrink-0">
                                        <Truck className="h-6 w-6 text-black dark:text-white" />
                                    </div>
                                    <div className="space-y-1">
                                        <h5 className="text-[10px] font-bold text-black dark:text-white uppercase tracking-[0.2em]">Express</h5>
                                        <p className="text-[9px] text-zinc-400 leading-tight">Priority Shipping</p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-center text-center gap-4 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 shadow-sm">
                                    <div className="h-12 w-12 rounded-2xl bg-zinc-50 dark:bg-white/5 flex items-center justify-center shrink-0">
                                        <RotateCcw className="h-6 w-6 text-black dark:text-white" />
                                    </div>
                                    <div className="space-y-1">
                                        <h5 className="text-[10px] font-bold text-black dark:text-white uppercase tracking-[0.2em]">Flexible</h5>
                                        <p className="text-[9px] text-zinc-400 leading-tight">30-Day Returns</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
