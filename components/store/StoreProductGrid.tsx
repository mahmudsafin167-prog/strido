"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Search, ShoppingBag } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ProductVariant } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/lib/cartStore";
import { X, Check } from "lucide-react";
import { useRouter } from "next/navigation";

export function StoreProductGrid() {
    const [products, setProducts] = useState<ProductVariant[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [quickAddProduct, setQuickAddProduct] = useState<ProductVariant | null>(null);
    const [selectedSize, setSelectedSize] = useState<number | null>(null);
    const [isAdding, setIsAdding] = useState(false);

    const addToCart = useCartStore((state) => state.addToCart);
    const router = useRouter();

    useEffect(() => {
        async function fetchProducts() {
            setLoading(true);
            try {
                const { data: models, error } = await supabase
                    .from("models")
                    .select(`
                        id,
                        name,
                        brand,
                        sale_price,
                        colors (
                            id,
                            color_name,
                            image_url,
                            sizes (
                                id,
                                size_value,
                                stock_quantity
                            )
                        )
                    `);

                if (error) {
                    console.error("Supabase Error Details:", {
                        message: error.message,
                        details: error.details,
                        hint: error.hint,
                        code: error.code
                    });
                    setProducts([]);
                    return;
                }

                // Fetch secondary images separately since relation might not be mapped in DB
                const { data: allImages } = await supabase
                    .from("product_images")
                    .select("color_id, image_url, is_primary");

                if (models) {
                    const variants: ProductVariant[] = [];
                    (models as any[]).forEach((model) => {
                        model.colors?.forEach((color: any) => {
                            const variantId = `${model.id}--${color.color_name}`;
                            const sizes = (color.sizes || [])
                                .filter((s: any) => s.stock_quantity > 0)
                                .map((s: any) => ({
                                    size_id: s.id,
                                    size: s.size_value,
                                    stock: s.stock_quantity
                                }));

                            if (sizes.length > 0) {
                                // Find images for this color variant from the separate fetch
                                const variantImages = allImages?.filter(img => img.color_id === color.id) || [];
                                const secondaryImage = variantImages.find(img => !img.is_primary)?.image_url;

                                variants.push({
                                    id: variantId,
                                    model_id: model.id,
                                    name: model.name,
                                    brand: model.brand,
                                    price: model.sale_price,
                                    color: color.color_name,
                                    image_url: color.image_url,
                                    secondary_image_url: secondaryImage,
                                    sizes: sizes
                                });
                            }
                        });
                    });
                    setProducts(variants);
                }
            } catch (err) {
                console.error("Unexpected error in fetchProducts:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchProducts();
    }, []);

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.brand.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-12">
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto relative group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 dark:text-zinc-500 group-focus-within:text-black dark:group-focus-within:text-blue-500 transition-colors" />
                <Input
                    placeholder="Search our premium collection..."
                    className="pl-14 h-16 bg-white dark:bg-zinc-900/50 border-zinc-200 dark:border-white/10 rounded-2xl focus:ring-2 focus:ring-black/5 dark:focus:ring-blue-500/50 transition-all text-lg shadow-sm dark:shadow-none text-black dark:text-white"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-6">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                        <div key={i} className="aspect-[3/4] rounded-2xl bg-zinc-100 dark:bg-zinc-900 animate-pulse border border-zinc-200 dark:border-white/5" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-6">
                    {filtered.map((product) => (
                        <div
                            key={product.id}
                            className="group relative flex flex-col bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 rounded-2xl overflow-hidden hover:border-zinc-300 dark:hover:border-blue-500/50 transition-all duration-300 hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.12)] dark:hover:shadow-[0_0_80px_-20px_rgba(59,130,246,0.2)] cursor-pointer hover:scale-105 hover:z-10"
                            onClick={() => router.push(`/products/${product.model_id}--${product.color}`)}
                        >
                            <div className="aspect-[3/4] relative overflow-hidden bg-zinc-50 dark:bg-zinc-950">
                                {product.image_url ? (
                                    <>
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            className={`object-cover w-full h-full transition-all duration-700 ${product.secondary_image_url ? 'group-hover:opacity-0 group-hover:scale-110' : 'group-hover:scale-110'}`}
                                        />
                                        {product.secondary_image_url && (
                                            <img
                                                src={product.secondary_image_url}
                                                alt={product.name}
                                                className="absolute inset-0 object-cover w-full h-full opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700"
                                            />
                                        )}
                                    </>
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center opacity-10 dark:opacity-20">
                                        <Package className="h-32 w-32" />
                                    </div>
                                )}

                                {/* Overlay Controls */}
                                <div className="absolute inset-0 bg-black/5 dark:bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <div className="bg-black dark:bg-white text-white dark:text-black px-8 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest transform translate-y-4 group-hover:translate-y-0 transition-transform">
                                        View Details
                                    </div>
                                </div>

                                <div className="absolute top-4 left-4 bg-white/90 dark:bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full border border-zinc-100 dark:border-white/10 shadow-sm">
                                    <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-zinc-600 dark:text-blue-400">
                                        {product.brand}
                                    </span>
                                </div>
                            </div>

                            <div className="p-3 space-y-0.5">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                    <span className="text-base font-bold text-black dark:text-white">
                                        ${product.price}
                                    </span>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setQuickAddProduct(product);
                                        }}
                                        className="h-7 w-7 rounded-lg bg-black dark:bg-blue-600 flex items-center justify-center hover:bg-zinc-800 dark:hover:bg-blue-500 transition-all hover:scale-110 active:scale-95 opacity-0 group-hover:opacity-100"
                                    >
                                        <ShoppingBag className="h-3.5 w-3.5 text-white" />
                                    </button>
                                </div>
                                <h3 className="text-xs font-bold text-black dark:text-white leading-tight line-clamp-2">{product.name}</h3>
                                <p className="text-[10px] text-zinc-500 font-medium">{product.color}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && filtered.length === 0 && (
                <div className="py-20 text-center space-y-6">
                    <div className="h-24 w-24 bg-white dark:bg-zinc-900 rounded-[2rem] flex items-center justify-center mx-auto border border-zinc-100 dark:border-white/10 shadow-sm">
                        <Search className="h-10 w-10 text-zinc-300 dark:text-zinc-700" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-2xl font-black text-black dark:text-white tracking-tight">NO ITEMS FOUND</h3>
                        <p className="text-zinc-500 font-medium">Try adjusting your search terms.</p>
                    </div>
                </div>
            )}
            {/* Quick Add Modal */}
            {quickAddProduct && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
                    <div
                        className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        onClick={() => setQuickAddProduct(null)}
                    />
                    <div className="relative bg-white border border-zinc-200 w-full max-w-lg rounded-[3rem] overflow-hidden shadow-[0_48px_96px_-24px_rgba(0,0,0,0.2)] animate-in zoom-in-95 slide-in-from-bottom-8 duration-500">
                        {/* Close Button */}
                        <button
                            onClick={() => setQuickAddProduct(null)}
                            className="absolute top-6 right-6 h-10 w-10 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-black hover:bg-zinc-200 transition-all z-10"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div className="flex flex-col md:flex-row h-full">
                            {/* Product Image */}
                            <div className="w-full md:w-1/2 aspect-square md:aspect-auto bg-zinc-50">
                                <img
                                    src={quickAddProduct.image_url}
                                    alt={quickAddProduct.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Content */}
                            <div className="w-full md:w-1/2 p-8 flex flex-col justify-between">
                                <div className="space-y-6">
                                    <div>
                                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.2em] mb-2">{quickAddProduct.brand}</p>
                                        <h3 className="text-3xl font-black text-black uppercase tracking-tighter leading-none">{quickAddProduct.name}</h3>
                                        <p className="text-2xl font-black text-black mt-3">${quickAddProduct.price}</p>
                                    </div>

                                    <div className="space-y-3">
                                        <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Select Size</p>
                                        <div className="grid grid-cols-4 gap-2">
                                            {quickAddProduct.sizes.map((s) => (
                                                <button
                                                    key={s.size_id}
                                                    onClick={() => setSelectedSize(s.size)}
                                                    className={`
                                                        h-12 rounded-xl text-xs font-bold transition-all border
                                                        ${selectedSize === s.size
                                                            ? 'bg-black border-black text-white shadow-[0_12px_24px_-8px_rgba(0,0,0,0.3)]'
                                                            : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:border-zinc-400'
                                                        }
                                                    `}
                                                >
                                                    {s.size}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-8">
                                    <button
                                        disabled={!selectedSize || isAdding}
                                        onClick={() => {
                                            const sizeObj = quickAddProduct.sizes.find(s => s.size === selectedSize);
                                            if (!sizeObj) return;

                                            setIsAdding(true);
                                            addToCart({
                                                id: sizeObj.size_id.toString(),
                                                size_id: sizeObj.size_id,
                                                model_id: quickAddProduct.model_id,
                                                name: quickAddProduct.name,
                                                brand: quickAddProduct.brand,
                                                price: quickAddProduct.price,
                                                color: quickAddProduct.color,
                                                size: selectedSize!,
                                                maxStock: sizeObj.stock,
                                                image_url: quickAddProduct.image_url
                                            });

                                            setTimeout(() => {
                                                setIsAdding(false);
                                                setQuickAddProduct(null);
                                                setSelectedSize(null);
                                                router.push('/cart');
                                            }, 500);
                                        }}
                                        className={`
                                            w-full h-16 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all
                                            ${isAdding
                                                ? 'bg-green-600 text-white'
                                                : 'bg-black text-white hover:bg-zinc-800 shadow-xl shadow-black/10 disabled:opacity-30'
                                            }
                                        `}
                                    >
                                        {isAdding ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <Check className="h-4 w-4" /> Added to Bag
                                            </span>
                                        ) : (
                                            "Add to Shopping Bag"
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
