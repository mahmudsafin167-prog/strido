"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ProductVariant } from "@/lib/types";

type SizeSelectionModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product: ProductVariant | null;
    onSelectSize: (sizeId: number, size: number, stock: number) => void;
};

export function SizeSelectionModal({ open, onOpenChange, product, onSelectSize }: SizeSelectionModalProps) {
    if (!product) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[400px] bg-zinc-950 border-white/5 text-white rounded-3xl shadow-2xl overflow-hidden">
                <DialogHeader className="pb-4">
                    <DialogTitle className="text-xl font-black uppercase tracking-tighter text-gold italic">
                        {product.name} <span className="text-zinc-500 not-italic ml-2">{product.color}</span>
                    </DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-3 gap-4 py-4">
                    {product.sizes.sort((a, b) => a.size - b.size).map((s) => (
                        <Button
                            key={s.size_id}
                            variant="outline"
                            className="h-20 flex flex-col items-center justify-center border-white/5 bg-black hover:bg-gold hover:text-black hover:border-gold disabled:opacity-20 disabled:grayscale transition-all duration-300 rounded-2xl group relative overflow-hidden"
                            disabled={s.stock <= 0}
                            onClick={() => {
                                onSelectSize(s.size_id, s.size, s.stock);
                                onOpenChange(false);
                            }}
                        >
                            <span className="font-black text-2xl tracking-tighter group-hover:scale-110 transition-transform">{s.size}</span>
                            <span className="text-[9px] font-black uppercase tracking-widest opacity-50 group-hover:opacity-100">
                                {s.stock > 0 ? `${s.stock} IN STOCK` : 'DEPLETED'}
                            </span>
                            {s.stock > 0 && (
                                <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-gold group-hover:bg-black transition-colors" />
                            )}
                        </Button>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
