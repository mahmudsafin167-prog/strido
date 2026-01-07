"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Trophy } from "lucide-react";

export default function TopSellingPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchTopProducts() {
            try {
                // Fetch sale items with product details
                const { data, error } = await supabase
                    .from('sale_items')
                    .select(`
                        quantity,
                        sizes (
                            colors (
                                models (
                                    name,
                                    brand
                                )
                            )
                        )
                    `);

                if (error) throw error;

                // Aggregate quantities
                const aggregated = (data || []).reduce((acc: any, item: any) => {
                    // Navigate nested structure carefully
                    const model = item.sizes?.colors?.models;
                    if (!model) return acc;

                    const name = `${model.brand} ${model.name}`;
                    if (!acc[name]) acc[name] = { name, brand: model.brand, quantity: 0 };
                    acc[name].quantity += item.quantity || 0;
                    return acc;
                }, {});

                // Sort by quantity desc
                const sorted = Object.values(aggregated).sort((a: any, b: any) => b.quantity - a.quantity);
                setProducts(sorted);
            } catch (err) {
                console.error("Error fetching top products:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchTopProducts();
    }, []);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-black text-white tracking-widest uppercase italic border-l-4 border-amber-500 pl-4">Performance <span className="text-amber-500 text-lg not-italic ml-2 opacity-50">Ranking</span></h1>
                <p className="text-zinc-500 mt-1 font-medium">Bestselling items and volume leaders.</p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-zinc-950/50 overflow-hidden shadow-2xl">
                <Table>
                    <TableHeader className="bg-black">
                        <TableRow className="border-white/5 hover:bg-transparent">
                            <TableHead className="w-[60px] pl-6 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600">Rank</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Product Name</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5 text-right pr-6">Units Sold</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center h-48 text-zinc-700 text-[10px] uppercase font-black">
                                    Calculating rankings...
                                </TableCell>
                            </TableRow>
                        ) : products.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center h-48 text-zinc-700 text-[10px] uppercase font-black">
                                    No sales data available.
                                </TableCell>
                            </TableRow>
                        ) : (
                            products.map((product: any, index: number) => (
                                <TableRow key={product.name} className="border-white/5 hover:bg-amber-500/5 transition-colors group">
                                    <TableCell className="pl-6 font-black font-mono text-zinc-500">
                                        {index + 1}
                                        {index < 3 && <Trophy className={`h-3 w-3 inline ml-2 ${index === 0 ? 'text-yellow-400' : index === 1 ? 'text-zinc-400' : 'text-amber-700'}`} />}
                                    </TableCell>
                                    <TableCell className="font-bold text-white uppercase tracking-tighter text-sm">
                                        {product.name}
                                    </TableCell>
                                    <TableCell className="text-right pr-6 font-mono text-amber-500 font-black text-lg">
                                        {product.quantity}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
