"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Barcode from "react-barcode";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, X } from "lucide-react";

interface BulkBarcodeModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: Array<{
        name: string;
        brand: string;
        size: number;
        price: number;
        barcode: string;
    }>;
}

export function BulkBarcodeModal({ open, onOpenChange, items }: BulkBarcodeModalProps) {
    const [printing, setPrinting] = useState(false);

    const handlePrint = async () => {
        setPrinting(true);
        const { data: settings } = await supabase.from('settings').select('shop_name').single();
        const shopName = (settings?.shop_name || "STRIDO FOOTWEAR").toUpperCase();

        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const labelsHtml = items.map(item => `
            <div class="label-container">
                <div class="shop-name">${shopName}</div>
                <div class="model-info">${item.brand} - ${item.name}</div>
                <div class="variant-info">SIZE: ${item.size} | PRICE: $${item.price}</div>
                <div class="barcode-wrapper">
                    <svg id="barcode-${item.barcode}"></svg>
                </div>
            </div>
        `).join('');

        printWindow.document.write(`
            <html>
                <head>
                    <title>Print Barcodes - Strido</title>
                    <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
                    <style>
                        @page { size: auto; margin: 0; }
                        body { 
                            margin: 10mm; 
                            font-family: 'Inter', sans-serif;
                            display: grid;
                            grid-template-columns: repeat(3, 1fr);
                            gap: 5mm;
                            background: white;
                        }
                        .label-container {
                            border: 1px dashed #ccc;
                            padding: 5mm;
                            text-align: center;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            justify-content: center;
                            page-break-inside: avoid;
                            height: 40mm;
                        }
                        .shop-name { font-size: 8pt; font-weight: 900; letter-spacing: 1pt; margin-bottom: 1mm; color: black; }
                        .model-info { font-size: 7pt; font-weight: 700; color: #333; margin-bottom: 0.5mm; }
                        .variant-info { font-size: 8pt; font-weight: 900; color: black; margin-bottom: 2mm; }
                        .barcode-wrapper svg { width: 100%; height: auto; max-height: 15mm; }
                    </style>
                </head>
                <body>
                    ${labelsHtml}
                    <script>
                        window.onload = function() {
                            ${items.map(item => `
                                JsBarcode("#barcode-${item.barcode}", "${item.barcode}", {
                                    format: "CODE128",
                                    width: 2,
                                    height: 40,
                                    displayValue: true,
                                    fontSize: 10,
                                    margin: 0
                                });
                            `).join('')}
                            setTimeout(() => {
                                window.print();
                                window.close();
                            }, 500);
                        }
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
        setPrinting(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] bg-zinc-950 border-white/10 text-white">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Printer className="h-5 w-5 text-blue-500" />
                        Bulk Barcode Printing
                    </DialogTitle>
                    <DialogDescription className="text-zinc-400">
                        You have selected <strong>${items.length}</strong> items for printing.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4">
                    <div className="max-h-[300px] overflow-y-auto rounded-xl border border-white/5 bg-zinc-900/50">
                        <table className="w-full text-xs text-left">
                            <thead className="sticky top-0 bg-zinc-900 text-[10px] uppercase font-black text-zinc-500 border-b border-white/5">
                                <tr>
                                    <th className="px-4 py-2">Item</th>
                                    <th className="px-4 py-2">Barcode</th>
                                    <th className="px-4 py-2 text-right">Size</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {items.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-white/5">
                                        <td className="px-4 py-2">
                                            <div className="font-bold text-white uppercase truncate max-w-[150px]">{item.name}</div>
                                            <div className="text-[10px] text-zinc-500">{item.brand}</div>
                                        </td>
                                        <td className="px-4 py-2 font-mono text-blue-400">{item.barcode}</td>
                                        <td className="px-4 py-2 text-right font-bold text-zinc-300">{item.size}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <DialogFooter className="gap-3">
                    <Button
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                        className="rounded-xl font-bold uppercase text-[10px] tracking-widest text-zinc-500"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handlePrint}
                        disabled={printing || items.length === 0}
                        className="bg-blue-600 hover:bg-blue-500 rounded-xl font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-blue-500/20 px-8"
                    >
                        {printing ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Preparing...</>
                        ) : (
                            <><Printer className="mr-2 h-4 w-4" /> Generate Labels</>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function Loader2(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
    )
}
