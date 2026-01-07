"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

type InvoiceItem = {
    name: string;
    quantity: number;
    price: number;
};

type InvoiceProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    saleId: number | null;
    items: InvoiceItem[];
    total: number;
    date: Date;
};

export function InvoiceModal({ open, onOpenChange, saleId, items, total, date }: InvoiceProps) {

    const handlePrint = () => {
        window.print();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[400px] bg-black border border-blue-500/20 text-white rounded-3xl shadow-[0_0_50px_rgba(0,123,255,0.1)] p-0 overflow-hidden">
                <div className="bg-blue-500 h-1 w-full" />
                <DialogHeader className="p-8 text-center space-y-2">
                    <div className="mx-auto h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-2 border border-blue-500/20">
                        <Printer className="h-6 w-6" />
                    </div>
                    <DialogTitle className="text-2xl font-black uppercase tracking-[0.2em] italic text-blue-500">STRIDO</DialogTitle>
                    <DialogDescription className="text-zinc-500 text-[10px] font-black uppercase tracking-widest leading-relaxed">
                        Retail Invoice
                        <br />
                        Amin Bhaban, Charagali, Tongi
                    </DialogDescription>
                </DialogHeader>

                <div className="px-8 pb-8 space-y-6">
                    <div className="flex justify-between items-center border-y border-white/5 py-3">
                        <div className="flex flex-col">
                            <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Protocol ID</span>
                            <span className="text-xs font-mono font-bold">#S-00{saleId}</span>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Temporal Log</span>
                            <span className="text-xs font-mono font-bold">{date.toLocaleDateString()}</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {items.map((item, i) => (
                            <div key={i} className="flex justify-between items-start group">
                                <div className="flex flex-col">
                                    <span className="text-[11px] font-black uppercase tracking-tighter text-zinc-300 group-hover:text-blue-500 transition-colors">{item.name}</span>
                                    <span className="text-[10px] text-zinc-600 font-bold uppercase mt-0.5">X {item.quantity} units</span>
                                </div>
                                <span className="text-xs font-mono font-black text-white">${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>

                    <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10 flex justify-between items-end">
                        <div className="flex flex-col">
                            <span className="text-[9px] font-black text-blue-500 uppercase tracking-[0.2em]">Asset Total</span>
                            <span className="text-[10px] text-zinc-600 font-bold uppercase">Tax Exempt (POS)</span>
                        </div>
                        <span className="text-3xl font-black font-mono text-white tracking-tighter">${total.toFixed(2)}</span>
                    </div>
                </div>

                <DialogFooter className="p-8 bg-zinc-950/50 border-t border-white/5">
                    <Button onClick={handlePrint} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-black uppercase tracking-[0.3em] text-[10px] h-12 rounded-xl shadow-lg transition-transform active:scale-95">
                        <Printer className="h-4 w-4 mr-2" /> Dispatch Copy
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
