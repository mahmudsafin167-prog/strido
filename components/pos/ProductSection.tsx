"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Search, Package, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/lib/supabase";
import { useCartStore } from "@/lib/cartStore";
import { ProductVariant } from "@/lib/types";
import { SizeSelectionModal } from "@/components/pos/SizeSelectionModal";

export function ProductSection() {
    const [products, setProducts] = useState<ProductVariant[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedBrand, setSelectedBrand] = useState<string>("all");
    const addToCart = useCartStore((state) => state.addToCart);
    const searchInputRef = useMemo(() => React.createRef<HTMLInputElement>(), []);

    // Modal State
    const [selectionOpen, setSelectionOpen] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

    useEffect(() => {
        async function fetchProducts() {
            setLoading(true);
            const { data: models } = await supabase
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
                    stock_quantity,
                    barcode
                )
            )
        `);

            if (models) {
                const variantsMap = new Map<string, ProductVariant>();

                (models as any[]).forEach((model) => {
                    model.colors?.forEach((color: any) => {
                        const variantId = `${model.id}-${color.color_name}`;

                        const sizes = color.sizes
                            .filter((s: any) => s.stock_quantity > 0)
                            .map((s: any) => ({
                                size_id: s.id,
                                size: s.size_value,
                                stock: s.stock_quantity,
                                barcode: s.barcode
                            }));

                        // Only add if there are available sizes
                        if (sizes.length > 0) {
                            variantsMap.set(variantId, {
                                id: variantId,
                                model_id: model.id,
                                name: model.name,
                                brand: model.brand,
                                price: model.sale_price,
                                color: color.color_name,
                                image_url: color.image_url,
                                sizes: sizes
                            });
                        }
                    });
                });
                setProducts(Array.from(variantsMap.values()));
            }
            setLoading(false);
        }
        fetchProducts();
    }, []);

    // Auto-focus search on mount and blur
    useEffect(() => {
        if (searchInputRef.current) {
            searchInputRef.current.focus();
        }
        const handleBlur = () => {
            // Optional: Force focus back if desired, but might be annoying.
            // For now, just initial focus is good.
        };
        // window.removeEventListener('blur', handleBlur);
    }, [searchInputRef]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            const barcode = search.trim();
            if (!barcode) return;

            // Find product by barcode
            let found = false;
            for (const p of products) {
                const sizeMatch = p.sizes.find(s => s.barcode === barcode);
                if (sizeMatch && sizeMatch.stock > 0) {
                    addToCart({
                        id: sizeMatch.size_id.toString(),
                        size_id: sizeMatch.size_id,
                        model_id: p.model_id,
                        name: p.name,
                        brand: p.brand,
                        price: p.price,
                        color: p.color,
                        size: sizeMatch.size,
                        maxStock: sizeMatch.stock,
                        image_url: p.image_url
                    });
                    setSearch(""); // Clear for next scan
                    found = true;
                    // Auto-focus again just in case, though it should stay focused
                    searchInputRef.current?.focus();
                    break;
                }
            }
            if (!found && barcode.length >= 5) {
                // Could toast here if we had one
                console.log("Barcode not found:", barcode);
            }
        }
    };

    const uniqueBrands = useMemo(() => {
        const brands = new Set(products.map(p => p.brand));
        return Array.from(brands).sort();
    }, [products]);

    const filteredProducts = useMemo(() => {
        const lowerSearch = search.toLowerCase();
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(lowerSearch) ||
                p.brand.toLowerCase().includes(lowerSearch);

            const matchesBrand = selectedBrand === "all" || p.brand === selectedBrand;

            return matchesSearch && matchesBrand;
        });
    }, [search, products, selectedBrand]);

    const handleSelectSize = (sizeId: number, size: number, maxStock: number) => {
        if (!selectedVariant) return;
        addToCart({
            id: sizeId.toString(),
            size_id: sizeId,
            model_id: selectedVariant.model_id,
            name: selectedVariant.name,
            brand: selectedVariant.brand,
            price: selectedVariant.price,
            color: selectedVariant.color,
            size: size,
            maxStock: maxStock,
            image_url: selectedVariant.image_url
        });
    };

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-600 group-hover:text-blue-500 transition-colors" />
                    <Input
                        ref={searchInputRef}
                        placeholder="Scan or Search products..."
                        className="pl-10 bg-zinc-950 border-white/5 text-white placeholder:text-zinc-700 focus:border-blue-500/50 transition-all rounded-xl h-12 text-sm tracking-wide"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                </div>
                <div className="relative group">
                    <select
                        className="h-12 rounded-xl border border-white/5 bg-zinc-950 px-4 py-2 text-[10px] font-black uppercase tracking-widest focus:outline-none focus:border-blue-500/50 text-zinc-400 appearance-none min-w-[160px] cursor-pointer"
                        value={selectedBrand}
                        onChange={(e) => setSelectedBrand(e.target.value)}
                    >
                        <option value="all" className="bg-zinc-950">ALL BRANDS</option>
                        {uniqueBrands.map(brand => (
                            <option key={brand} value={brand} className="bg-zinc-950">{brand.toUpperCase()}</option>
                        ))}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-600 group-hover:text-blue-500 transition-colors">
                        <Package className="h-3 w-3" />
                    </div>
                </div>
            </div>

            <ScrollArea className="flex-1 pr-4 custom-scrollbar">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-64 gap-3">
                        <div className="h-10 w-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700">Loading Inventory...</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                        {filteredProducts.map((product) => (
                            <div
                                key={product.id}
                                className="group relative flex flex-col justify-between p-3 rounded-2xl border border-white/5 bg-zinc-950 hover:bg-blue-600/5 hover:border-blue-500/20 transition-all duration-500 cursor-pointer shadow-xl overflow-hidden"
                                onClick={() => {
                                    setSelectedVariant(product);
                                    setSelectionOpen(true);
                                }}
                            >
                                <div className="space-y-3">
                                    <div className="aspect-square rounded-xl bg-black flex items-center justify-center overflow-hidden relative group-hover:scale-[1.02] transition-transform duration-500">
                                        {product.image_url ? (
                                            <img src={product.image_url} alt={product.name} className="object-cover w-full h-full opacity-90 group-hover:opacity-100 transition-opacity" />
                                        ) : (
                                            <Package className="h-10 w-10 text-zinc-800" />
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                        <Badge className="absolute top-2 right-2 bg-blue-600 text-white border-none text-[9px] font-black uppercase px-2 py-0.5 rounded-md shadow-lg">
                                            {product.sizes.length} SIZES
                                        </Badge>
                                    </div>
                                    <div className="px-1">
                                        <h3 className="font-black text-[11px] uppercase tracking-tighter text-white truncate group-hover:text-blue-400 transition-colors">{product.name}</h3>
                                        <div className="flex items-center justify-between mt-1">
                                            <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest">{product.brand}</p>
                                            <div className="flex items-center gap-1.5 bg-black/40 px-2 py-0.5 rounded-full border border-white/5">
                                                <div className="w-2 h-2 rounded-full shadow-[0_0_5px_rgba(255,255,255,0.2)]" style={{ backgroundColor: product.color.toLowerCase() }}></div>
                                                <span className="text-[8px] font-black text-zinc-500 uppercase">{product.color}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 px-1 flex items-center justify-between">
                                    <span className="font-mono text-blue-400 font-black text-lg tracking-tighter">${product.price}</span>
                                    <div className="h-8 w-8 rounded-lg bg-blue-600/10 flex items-center justify-center text-blue-400 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                                        <Plus className="h-4 w-4" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </ScrollArea>

            <SizeSelectionModal
                open={selectionOpen}
                onOpenChange={setSelectionOpen}
                product={selectedVariant}
                onSelectSize={handleSelectSize}
            />
        </div>
    );
}
