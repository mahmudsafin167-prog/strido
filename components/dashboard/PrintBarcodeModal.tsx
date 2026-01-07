"use client";

import { useEffect, useState } from "react";
import Barcode from "react-barcode";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

type PrintBarcodeModalProps = {
    barcode: string | null | undefined;
    name: string;
    brand: string;
    size: number;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function PrintBarcodeModal({
    barcode,
    name,
    brand,
    size,
    open,
    onOpenChange
}: PrintBarcodeModalProps) {
    const handlePrint = () => {
        window.print();
    };

    if (!barcode) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[400px] bg-black border border-blue-500/20 text-white rounded-3xl shadow-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-black uppercase tracking-tighter text-blue-500 italic">Print Barcode</DialogTitle>
                    <DialogDescription className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-1">
                        Product: {brand} • {name}
                    </DialogDescription>
                </DialogHeader>

                <style>{printStyles}</style>
                <div className="flex flex-col items-center justify-center bg-white rounded-2xl my-6 mx-auto overflow-hidden print:m-0 print:rounded-none shadow-2xl print-area"
                    style={{ width: "1.59in", height: "0.98in", padding: "4px" }}>
                    <div className="text-black text-center font-black uppercase tracking-widest mb-1" style={{ fontSize: "9px", lineHeight: "1" }}>
                        STRIDO
                    </div>
                    <div className="flex justify-center items-center scale-[0.85] origin-top">
                        <Barcode
                            value={barcode}
                            width={1.2}
                            height={28}
                            fontSize={10}
                            margin={0}
                            background="#ffffff"
                            lineColor="#000000"
                        />
                    </div>
                    <div className="text-black text-center font-black uppercase tracking-tighter mt-1" style={{ fontSize: "8px", lineHeight: "1" }}>
                        {brand} {name} • SZ {size}
                    </div>
                </div>

                <DialogFooter className="print:hidden mt-2">
                    <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-[0.3em] text-[10px] h-12 w-full rounded-xl shadow-lg transition-transform active:scale-95">
                        <Printer className="mr-3 h-4 w-4" /> Print Label
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// Add these global styles for printing labels specifically
// In a real app we'd add this to globals.css but for a quick fix:
const printStyles = `
@media print {
  @page {
    size: 1.59in 0.98in;
    margin: 0;
  }
  body * {
    visibility: hidden;
  }
  .print-area, .print-area * {
    visibility: visible;
  }
  .print-area {
    position: fixed;
    left: 0;
    top: 0;
    width: 1.59in;
    height: 0.98in;
    display: flex !important;
    align-items: center;
    justify-content: center;
  }
}
`;
