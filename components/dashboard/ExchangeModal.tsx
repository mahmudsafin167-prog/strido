"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, RefreshCw, AlertTriangle, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";

// Simple replacement for toast if not available
const alert = (msg: string) => window.alert(msg);

interface ExchangeModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    originalOrder: any;
    onSuccess: () => void;
}

export function ExchangeModal({ open, onOpenChange, originalOrder, onSuccess }: ExchangeModalProps) {
    const [step, setStep] = useState(1); // 1: Select Return, 2: Select Replacement, 3: Confirm
    const [orderItems, setOrderItems] = useState<any[]>([]);
    const [selectedReturnItem, setSelectedReturnItem] = useState<any>(null);
    const [availableSizes, setAvailableSizes] = useState<any[]>([]);
    const [selectedSize, setSelectedSize] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && originalOrder) {
            fetchOrderItems();
            setStep(1);
            setSelectedReturnItem(null);
            setSelectedSize(null);
        }
    }, [open, originalOrder]);

    const fetchOrderItems = async () => {
        const { data, error } = await supabase
            .from('sale_items')
            .select(`
                id,
                quantity,
                price,
                sizes (
                    id,
                    size_value,
                    colors (
                        id,
                        color_name,
                        image_url,
                        models (
                            id,
                            name,
                            brand
                        )
                    )
                )
            `)
            .eq('sale_id', originalOrder.id);

        if (error) console.error("Error fetching items:", error);
        else setOrderItems(data || []);
    };

    const fetchAvailableSizes = async (modelId: string, colorId: string) => {
        setLoading(true);
        const { data, error } = await supabase
            .from('sizes')
            .select('id, size_value, stock_quantity')
            .eq('color_id', colorId)
            .gt('stock_quantity', 0) // Only available stock
            .order('size_value', { ascending: true });

        if (error) console.error("Error fetching sizes:", error);
        else setAvailableSizes(data || []);
        setLoading(false);
    };

    const handleReturnSelect = (item: any) => {
        setSelectedReturnItem(item);
        // Fetch sizes for the SAME model/color
        if (item.sizes?.colors) {
            fetchAvailableSizes(item.sizes.colors.models.id, item.sizes.colors.id);
        }
        setStep(2);
    };

    const handleExchange = async () => {
        if (!selectedReturnItem || !selectedSize) return;
        setLoading(true);

        try {
            // 1. Restock Returned Item
            const { error: restockErr } = await supabase.rpc('increment_stock', {
                row_id: selectedReturnItem.sizes.id,
                qty: 1 // Assuming 1-for-1 exchange for now
            });
            if (restockErr) {
                // Fallback
                const { data: currStock } = await supabase.from('sizes').select('stock_quantity').eq('id', selectedReturnItem.sizes.id).single();
                if (currStock) {
                    await supabase.from('sizes').update({ stock_quantity: currStock.stock_quantity + 1 }).eq('id', selectedReturnItem.sizes.id);
                }
            }

            // 2. Destock New Item
            const { error: destockErr } = await supabase.rpc('decrement_stock', {
                row_id: selectedSize.id,
                qty: 1
            });
            if (destockErr) {
                // Fallback
                const { data: currNewStock } = await supabase.from('sizes').select('stock_quantity').eq('id', selectedSize.id).single();
                if (currNewStock) {
                    await supabase.from('sizes').update({ stock_quantity: currNewStock.stock_quantity - 1 }).eq('id', selectedSize.id);
                }
            }

            // 3. Create Exchange Invoice (Zero Value)
            const { data: saleData, error: saleErr } = await supabase
                .from('sales')
                .insert({
                    total_amount: 0,
                    status: 'Exchange',
                    customer_name: originalOrder.customer_name,
                    customer_phone: originalOrder.customer_phone,
                    customer_address: originalOrder.customer_address,
                    payment_method: 'Exchange'
                })
                .select()
                .single();

            if (saleErr) throw saleErr;

            // 4. Record New Item
            const { error: itemErr } = await supabase
                .from('sale_items')
                .insert({
                    sale_id: saleData.id,
                    size_id: selectedSize.id,
                    quantity: 1,
                    price: 0 // Zero price for exchange
                });

            if (itemErr) throw itemErr;

            // 5. Mark original item as Returned? 
            // Optional: We might want to mark the specific sale_item as returned or just log it.
            // For now, we just rely on the new "Exchange" record.

            onSuccess();
            onOpenChange(false);
            alert("Exchange successful! Inventory updated.");

        } catch (error: any) {
            console.error("Exchange failed:", error);
            alert("Exchange failed: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-zinc-950 border-white/10 text-white max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-white italic">
                        Exchange <span className="text-blue-500">Flow</span>
                    </DialogTitle>
                </DialogHeader>

                <div className="h-[300px] py-4">
                    {step === 1 && (
                        <div className="space-y-4">
                            <p className="text-[10px] bg-zinc-900/50 p-2 rounded text-zinc-500 font-bold uppercase tracking-widest">Select item to return</p>
                            <div className="space-y-2">
                                {orderItems.map((item) => (
                                    <div
                                        key={item.id}
                                        onClick={() => handleReturnSelect(item)}
                                        className="p-3 bg-black border border-white/5 rounded-xl flex items-center justify-between hover:border-blue-500/50 cursor-pointer transition-all group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 bg-zinc-900 rounded-lg overflow-hidden">
                                                {item.sizes?.colors?.image_url && <img src={item.sizes.colors.image_url} className="h-full w-full object-cover" />}
                                            </div>
                                            <div>
                                                <p className="text-xs font-black uppercase text-white">{item.sizes?.colors?.models?.brand} {item.sizes?.colors?.models?.name}</p>
                                                <p className="text-[10px] text-zinc-500 font-bold">Size: {item.sizes?.size_value} • {item.sizes?.colors?.color_name}</p>
                                            </div>
                                        </div>
                                        <ArrowRight className="h-4 w-4 text-zinc-700 group-hover:text-blue-500" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 2 && selectedReturnItem && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="text-[10px] h-6 px-2 text-zinc-500">Back</Button>
                                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Select replacement size</p>
                            </div>

                            <div className="grid grid-cols-4 gap-3">
                                {availableSizes.map((size) => (
                                    <Button
                                        key={size.id}
                                        variant="outline"
                                        disabled={size.size_value == selectedReturnItem.sizes.size_value} // Convert to string/number safely
                                        onClick={() => setSelectedSize(size)}
                                        className={`h-14 flex flex-col items-center justify-center border-white/10 ${selectedSize?.id === size.id ? 'bg-blue-600 border-blue-600 text-white' : 'bg-black text-zinc-400 hover:text-white'}`}
                                    >
                                        <span className="text-sm font-black">{size.size_value}</span>
                                        <span className="text-[8px] opacity-70">{size.stock_quantity} left</span>
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    {step === 2 && (
                        <Button
                            onClick={handleExchange}
                            disabled={!selectedSize || loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest"
                        >
                            {loading ? "Processing..." : "Confirm Exchange"}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
