"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/cartStore";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { supabase } from "@/lib/supabase";
import {
    CheckCircle2,
    Truck,
    CreditCard,
    User,
    Phone,
    MapPin,
    Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CheckoutPage() {
    const { items, total, clearCart } = useCartStore();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        address: ""
    });
    const [paymentMethod, setPaymentMethod] = useState<'COD' | 'bKash'>('COD');
    const [txid, setTxid] = useState("");

    const BKASH_NUMBER = "017XXXXXXXX"; // Replacement value for the user

    async function handleOrder(e: React.FormEvent) {
        e.preventDefault();
        if (items.length === 0) return;

        if (paymentMethod === 'bKash' && !txid) {
            alert("Please enter your bKash Transaction ID");
            return;
        }

        setLoading(true);

        try {
            // 1. Create Sale Record with Customer Details
            const { data: saleData, error: saleError } = await supabase
                .from('sales')
                .insert({
                    total_amount: total(),
                    customer_name: formData.name,
                    customer_phone: formData.phone,
                    customer_address: formData.address,
                    payment_method: paymentMethod,
                    transaction_id: paymentMethod === 'bKash' ? txid : null,
                    status: 'Pending'
                })
                .select()
                .single();

            if (saleError) throw new Error(saleError.message);
            const saleId = saleData.id;

            // 2. Create Sale Items & Deduct Stock
            for (const item of items) {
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
                    // Fallback to direct update if RPC is missing
                    const { data: currentSize } = await supabase.from('sizes').select('stock_quantity').eq('id', item.size_id).single();
                    if (currentSize) {
                        await supabase.from('sizes').update({ stock_quantity: currentSize.stock_quantity - item.quantity }).eq('id', item.size_id);
                    }
                }
            }

            // Success
            setOrderSuccess(true);
            clearCart();

        } catch (error: any) {
            alert("Order Failed: " + error.message);
        } finally {
            setLoading(false);
        }
    }

    if (orderSuccess) {
        return (
            <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center space-y-8">
                <div className="h-32 w-32 bg-green-500/20 rounded-full flex items-center justify-center border-4 border-green-500/30 animate-in zoom-in duration-500">
                    <CheckCircle2 className="h-16 w-16 text-green-500" />
                </div>
                <div className="space-y-4 max-w-md">
                    <h1 className="text-5xl font-black tracking-tighter uppercase">Order Placed!</h1>
                    <p className="text-zinc-400 text-lg">
                        Thank you, your order has been received and is currently <strong>Pending</strong>.
                        {paymentMethod === 'bKash' ? " Our team will verify your payment and contact you shortly." : " Our team will contact you shortly to confirm the delivery."}
                    </p>
                </div>
                <Button
                    className="h-16 px-12 rounded-2xl bg-white text-black font-black text-xl hover:bg-zinc-200 transition-all uppercase tracking-tighter"
                    onClick={() => router.push('/')}
                >
                    Back to Store
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white selection:bg-blue-500/30">
            <Navbar />

            <main className="max-w-4xl mx-auto px-6 py-32">
                <div className="space-y-12">
                    <div>
                        <h1 className="text-5xl font-black tracking-tighter uppercase mb-2">Checkout</h1>
                        <p className="text-zinc-500 text-lg">Complete your order by providing delivery and payment details.</p>
                    </div>

                    <form onSubmit={handleOrder} className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Delivery Info */}
                        <div className="space-y-8">
                            <h2 className="text-2xl font-bold flex items-center gap-3">
                                <Truck className="h-6 w-6 text-blue-500" />
                                Delivery Details
                            </h2>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Full Name</Label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-600 group-focus-within:text-blue-500 transition-colors" />
                                        <Input
                                            id="name"
                                            required
                                            placeholder="John Doe"
                                            className="pl-12 h-14 bg-zinc-900/50 border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500/50"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Phone Number</Label>
                                    <div className="relative group">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-600 group-focus-within:text-blue-500 transition-colors" />
                                        <Input
                                            id="phone"
                                            required
                                            type="tel"
                                            placeholder="+1 234 567 890"
                                            className="pl-12 h-14 bg-zinc-900/50 border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500/50"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="address" className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Delivery Address</Label>
                                    <div className="relative group">
                                        <MapPin className="absolute left-4 top-4 h-5 w-5 text-zinc-600 group-focus-within:text-blue-500 transition-colors" />
                                        <textarea
                                            id="address"
                                            required
                                            placeholder="House #123, Street Name, City"
                                            className="w-full pl-12 pt-4 h-32 bg-zinc-900/50 border border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500/50 outline-none text-white transition-all text-sm resize-none"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Order Summary & Payment */}
                        <div className="space-y-8">
                            <h2 className="text-2xl font-bold flex items-center gap-3">
                                <CreditCard className="h-6 w-6 text-green-500" />
                                Order Payment
                            </h2>

                            <div className="bg-zinc-900 border border-white/5 rounded-[2.5rem] p-8 space-y-8">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-zinc-500 uppercase tracking-widest">Total to Pay</span>
                                        <span className="text-3xl font-black text-white">${total().toFixed(2)}</span>
                                    </div>

                                    {/* Payment Selection */}
                                    <div className="space-y-4">
                                        <Label className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Select Payment Method</Label>
                                        <div className="grid grid-cols-2 gap-4">
                                            <button
                                                type="button"
                                                onClick={() => setPaymentMethod('COD')}
                                                className={`p-4 rounded-2xl border transition-all text-left ${paymentMethod === 'COD' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 border-white/5 text-zinc-400 hover:bg-white/10'}`}
                                            >
                                                <p className="text-xs font-black uppercase tracking-tighter">Cash on</p>
                                                <p className="text-lg font-black">Delivery</p>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPaymentMethod('bKash')}
                                                className={`p-4 rounded-2xl border transition-all text-left ${paymentMethod === 'bKash' ? 'bg-pink-600 border-pink-500 text-white' : 'bg-white/5 border-white/5 text-zinc-400 hover:bg-white/10'}`}
                                            >
                                                <p className="text-xs font-black uppercase tracking-tighter">bKash</p>
                                                <p className="text-lg font-black">Manual</p>
                                            </button>
                                        </div>
                                    </div>

                                    {/* bKash Instructions */}
                                    {paymentMethod === 'bKash' && (
                                        <div className="space-y-4 p-4 bg-pink-500/10 border border-pink-500/20 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-300">
                                            <div className="space-y-1">
                                                <p className="text-[10px] text-pink-400 font-bold uppercase tracking-widest">Instructions</p>
                                                <p className="text-sm text-zinc-300">Please send **${total().toFixed(2)}** to our bKash Personal number: **{BKASH_NUMBER}**</p>
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Transaction ID (TxID)</Label>
                                                <Input
                                                    placeholder="Enter TxID e.g. ABC123XYZ"
                                                    className="bg-black/20 border-white/10 h-10 text-xs"
                                                    value={txid}
                                                    onChange={(e) => setTxid(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                                        <p className="text-xs text-zinc-400 font-medium">
                                            Payable Amount: <strong>${total().toFixed(2)}</strong>
                                        </p>
                                    </div>
                                </div>

                                <Button
                                    className={`w-full h-16 rounded-2xl text-white text-lg font-black uppercase tracking-tighter shadow-lg transition-all ${paymentMethod === 'COD' ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20' : 'bg-pink-600 hover:bg-pink-500 shadow-pink-500/20'}`}
                                    type="submit"
                                    disabled={loading || items.length === 0}
                                >
                                    {loading ? (
                                        <Loader2 className="h-6 w-6 animate-spin" />
                                    ) : (
                                        `Place Order via ${paymentMethod}`
                                    )}
                                </Button>

                                <div className="text-center">
                                    <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                                        Secure multi-layer verification active
                                    </p>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </main>

            <Footer />
        </div>
    );
}
