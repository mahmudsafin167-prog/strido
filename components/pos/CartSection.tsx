"use client";

import { useState } from "react";
import { Trash2, ShoppingCart, Minus, Plus, CreditCard, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/lib/cartStore";
import { supabase } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";
import { InvoiceModal } from "@/components/pos/InvoiceModal";

export function CartSection() {
    const { items, removeFromCart, updateQuantity, total, clearCart } = useCartStore();
    const [processing, setProcessing] = useState(false);
    const [invoiceOpen, setInvoiceOpen] = useState(false);
    const [lastSale, setLastSale] = useState<{ id: number; total: number; date: Date; items: any[] } | null>(null);

    async function handleCheckout() {
        if (items.length === 0) return;
        setProcessing(true);

        const currentItems = [...items]; // Capture snapshot
        const totalAmount = total();

        try {
            // 1. Create Sale Record
            const { data: saleData, error: saleError } = await supabase
                .from('sales')
                .insert({
                    total_amount: totalAmount,
                    status: 'pos_sale'
                })
                .select()
                .single();

            if (saleError) throw new Error(saleError.message);
            const saleId = saleData.id;

            // 2. Create Sale Items & Deduct Stock
            for (const item of currentItems) {
                // Record Item
                const { error: itemError } = await supabase
                    .from('sale_items')
                    .insert({
                        sale_id: saleId,
                        size_id: item.size_id,
                        quantity: item.quantity,
                        price: item.price
                    });

                if (itemError) throw new Error("Failed to record item: " + itemError.message);

                // Deduct Stock
                const { error: stockError } = await supabase.rpc('decrement_stock', {
                    row_id: item.size_id,
                    qty: item.quantity
                });

                if (stockError) {
                    console.warn("RPC decrement_stock failed, falling back to direct update", stockError);
                    // Fallback to direct update if RPC is missing
                    const { data: currentSize, error: fetchError } = await supabase
                        .from('sizes')
                        .select('stock_quantity')
                        .eq('id', item.size_id)
                        .single();

                    if (currentSize && !fetchError) {
                        const { error: updateError } = await supabase
                            .from('sizes')
                            .update({ stock_quantity: currentSize.stock_quantity - item.quantity })
                            .eq('id', item.size_id);

                        if (updateError) console.error("Fallback update failed:", updateError);
                    }
                }
            }

            // Success: Prepare Invoice Data
            setLastSale({
                id: saleId,
                total: totalAmount,
                date: new Date(),
                items: currentItems.map(i => ({ name: i.name, quantity: i.quantity, price: i.price }))
            });
            setInvoiceOpen(true);
            clearCart();

        } catch (error: any) {
            alert("Checkout Failed: " + error.message);
            console.error(error);
        } finally {
            setProcessing(false);
        }
    }

    return (
        <div className="flex flex-col h-full bg-zinc-950/50 rounded-2xl border border-white/5 overflow-hidden shadow-2xl backdrop-blur-xl">
            <div className="p-5 border-b border-white/5 flex items-center gap-3 bg-black">
                <div className="h-8 w-8 rounded-lg bg-blue-600/10 flex items-center justify-center text-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.1)]">
                    <ShoppingCart className="h-4 w-4" />
                </div>
                <h2 className="font-black uppercase tracking-widest text-[11px] text-white italic">Current Order</h2>
                <Badge className="ml-auto bg-blue-600 text-white border-none text-[9px] font-black uppercase px-2 py-0.5 rounded-md">
                    {items.length} ITEMS
                </Badge>
            </div>

            <ScrollArea className="flex-1 p-5 custom-scrollbar">
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-zinc-800 space-y-4 py-20 grayscale opacity-40">
                        <ShoppingCart className="h-16 w-16 stroke-[1]" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em]">Cart is Empty</span>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {items.map((item) => (
                            <div key={item.id} className="flex gap-4 items-center bg-black/40 p-4 rounded-xl border border-white/5 group hover:border-blue-500/20 transition-all duration-300">
                                <div className="h-14 w-14 rounded-lg bg-black flex items-center justify-center shrink-0 overflow-hidden border border-white/5">
                                    {item.image_url ? (
                                        <img src={item.image_url} className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                    ) : (
                                        <Package className="h-6 w-6 text-zinc-800" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-black text-[11px] uppercase tracking-tighter text-white truncate group-hover:text-blue-400 transition-colors">{item.name}</h4>
                                    <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest mt-1 flex items-center gap-2">
                                        SZ {item.size} <span className="text-[8px] opacity-30">•</span> {item.color}
                                    </p>
                                    <div className="flex items-center justify-between mt-3">
                                        <div className="flex items-center gap-3 bg-black/60 rounded-lg p-0.5 border border-white/5">
                                            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-blue-600 hover:text-white transition-all" onClick={() => updateQuantity(item.id, -1)}>
                                                <Minus className="h-3 w-3" />
                                            </Button>
                                            <span className="text-xs font-black font-mono w-4 text-center text-white">{item.quantity}</span>
                                            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md hover:bg-blue-600 hover:text-white transition-all" onClick={() => updateQuantity(item.id, 1)}>
                                                <Plus className="h-3 w-3" />
                                            </Button>
                                        </div>
                                        <span className="font-black font-mono text-sm tracking-tighter text-white group-hover:text-blue-400 transition-colors">${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-800 hover:text-red-500 hover:bg-red-500/5 rounded-lg transition-all" onClick={() => removeFromCart(item.id)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </ScrollArea>

            <div className="p-6 bg-black border-t border-white/5 space-y-6">
                <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Sub-Total</span>
                        <span className="font-black font-mono text-white tracking-tighter">${total().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">ST Tax</span>
                        <span className="font-black font-mono text-zinc-800 tracking-tighter">$0.00</span>
                    </div>
                    <Separator className="bg-white/5" />
                    <div className="flex justify-between items-end">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 italic">Grand Total</span>
                        <span className="font-black font-mono text-3xl tracking-tighter text-white">${total().toFixed(2)}</span>
                    </div>
                </div>

                <Button
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.3em] text-[10px] h-14 rounded-xl shadow-[0_0_25px_rgba(37,99,235,0.15)] transition-transform active:scale-[0.98]"
                    disabled={items.length === 0 || processing}
                    onClick={handleCheckout}
                >
                    {processing ? (
                        <div className="flex items-center gap-2">
                            <div className="h-4 w-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                            COMMITTING...
                        </div>
                    ) : (
                        <>
                            <CreditCard className="mr-3 h-4 w-4" /> SECURE CHECKOUT
                        </>
                    )}
                </Button>
            </div>

            {lastSale && (
                <InvoiceModal
                    open={invoiceOpen}
                    onOpenChange={setInvoiceOpen}
                    saleId={lastSale.id}
                    items={lastSale.items}
                    total={lastSale.total}
                    date={lastSale.date}
                />
            )}
        </div>
    );
}
