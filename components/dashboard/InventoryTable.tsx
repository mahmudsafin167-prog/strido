"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Printer, Pencil, Trash2, Zap, AlertTriangle } from "lucide-react";
import dynamic from "next/dynamic";
import { PrintBarcodeModal } from "@/components/dashboard/PrintBarcodeModal";
import { Checkbox } from "@/components/ui/checkbox";
import { BulkBarcodeModal } from "@/components/dashboard/BulkBarcodeModal";
import { BulkImageUploaderModal } from "@/components/dashboard/BulkImageUploaderModal";
import { useSearchParams } from "next/navigation";

const AddProductModal = dynamic(
    () => import("@/components/dashboard/AddProductModal").then((mod) => mod.AddProductModal),
    { ssr: false }
);

const BulkImportModal = dynamic(
    () => import("@/components/dashboard/BulkImportModal").then((mod) => mod.BulkImportModal),
    { ssr: false }
);

const EditProductModal = dynamic(
    () => import("@/components/dashboard/EditProductModal").then((mod) => mod.EditProductModal),
    { ssr: false }
);

type ShoeModel = {
    id: string;
    name: string;
    brand: string;
    sale_price: number;
    colors: {
        color_name: string;
        sizes: {
            size_value: number;
            stock_quantity: number;
        }[];
    }[];
};

type FlatShoeItem = {
    id: string;
    name: string;
    brand: string;
    color: string;
    size: number;
    price: number;
    cost_price: number;
    stock: number;
    damaged: number;
    barcode: string;
    image_url?: string;
}

export function InventoryTable() {
    const [data, setData] = useState<FlatShoeItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [printOpen, setPrintOpen] = useState(false);
    const [printItem, setPrintItem] = useState<FlatShoeItem | null>(null);
    const [editOpen, setEditOpen] = useState(false);
    const [editItem, setEditItem] = useState<{ id: string, color: string } | null>(null);
    const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set());
    const [bulkPrintOpen, setBulkPrintOpen] = useState(false);
    const [showOnlyMissingImages, setShowOnlyMissingImages] = useState(false);
    const [bulkImageOpen, setBulkImageOpen] = useState(false);

    const fetchData = useCallback(async () => {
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
                color_name,
                image_url,
                sizes (
                    size_value,
                    stock_quantity,
                    barcode,
                    cost_price,
                    damaged_quantity
                )
            )
        `)
                .order('id', { ascending: false });

            if (error) {
                console.error("Error fetching inventory:", error);
            } else if (models) {
                // Flatten the nested data
                const flatList: FlatShoeItem[] = [];
                (models as any[]).forEach((model) => {
                    model.colors?.forEach((color: any) => {
                        color.sizes?.forEach((size: any) => {
                            flatList.push({
                                id: model.id,
                                name: model.name,
                                brand: model.brand,
                                price: model.sale_price,
                                cost_price: size.cost_price,
                                color: color.color_name,
                                size: size.size_value,
                                stock: size.stock_quantity,
                                damaged: size.damaged_quantity || 0,
                                barcode: size.barcode,
                                image_url: color.image_url
                            });
                        });
                    });
                });
                setData(flatList);
            }
        } catch (err) {
            console.error("Unexpected error:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const toggleSelectAll = () => {
        if (selectedItems.size === data.length) {
            setSelectedItems(new Set());
        } else {
            setSelectedItems(new Set(data.map((_, idx) => idx)));
        }
    };

    const toggleSelectItem = (idx: number) => {
        const next = new Set(selectedItems);
        if (next.has(idx)) {
            next.delete(idx);
        } else {
            next.add(idx);
        }
        setSelectedItems(next);
    };

    // ... inside InventoryTable function
    const searchParams = useSearchParams();
    const viewMode = searchParams.get('view');

    const filteredData = data.filter(item => {
        if (showOnlyMissingImages && item.image_url) return false;
        if (viewMode === 'damaged' && item.damaged === 0) return false;
        return true;
    });

    const selectedRows = filteredData.filter((_, idx) => selectedItems.has(idx)).map(row => ({
        id: row.id,
        name: row.name,
        color: row.color,
        brand: row.brand,
        barcode: row.barcode,
        size: row.size,
        price: row.price
    }));

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center gap-3 bg-zinc-950/50 p-4 rounded-2xl border border-white/5 shadow-xl">
                <div className="flex items-center gap-2">
                    {selectedItems.size > 0 && (
                        <div className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-300">
                            <Button
                                className="bg-zinc-900 text-zinc-400 border border-white/5 hover:border-blue-500/30 hover:text-blue-400 transition-all rounded-xl h-10 px-4 text-[10px] font-black uppercase tracking-widest"
                                onClick={() => setBulkPrintOpen(true)}
                            >
                                <Printer className="h-4 w-4 mr-2" />
                                Batch Print ({selectedItems.size})
                            </Button>
                            <Button
                                className="bg-blue-600/10 text-blue-400 border border-blue-500/20 hover:bg-blue-600/20 transition-all rounded-xl h-10 px-4 text-[10px] font-black uppercase tracking-widest"
                                onClick={() => setBulkImageOpen(true)}
                            >
                                <Zap className="h-4 w-4 mr-2" />
                                Studio Sync
                            </Button>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    {viewMode === 'damaged' && (
                        <Badge variant="destructive" className="h-10 px-4 text-[10px] font-black uppercase tracking-widest bg-red-500/10 text-red-500 border border-red-500/20">
                            <AlertTriangle className="h-4 w-4 mr-2" /> Damaged Assets
                        </Badge>
                    )}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowOnlyMissingImages(!showOnlyMissingImages)}
                        className={`rounded-xl h-10 px-4 text-[10px] font-black uppercase tracking-widest transition-all ${showOnlyMissingImages
                            ? "bg-red-500/10 border-red-500/50 text-red-500"
                            : "bg-zinc-900 border-white/5 text-zinc-400 hover:border-blue-500/20"
                            }`}
                    >
                        {showOnlyMissingImages ? "Missing Photos Detected" : "Filter: All Assets"}
                    </Button>
                    <BulkImportModal onSuccess={fetchData} />
                    <AddProductModal onSuccess={fetchData} />
                </div>
            </div>

            <div className="rounded-2xl border border-white/5 overflow-hidden bg-zinc-950/50 shadow-2xl">
                <Table>
                    <TableHeader className="bg-black">
                        <TableRow className="hover:bg-transparent border-white/5 h-14">
                            <TableHead className="w-[50px] pl-6">
                                <Checkbox
                                    checked={filteredData.length > 0 && selectedItems.size === filteredData.length}
                                    onCheckedChange={(checked: boolean) => setSelectedItems(checked ? new Set(filteredData.map((_, i) => i)) : new Set())}
                                    className="border-white/20 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white"
                                />
                            </TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-widest text-zinc-600">ID</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-widest text-zinc-600">Product</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-widest text-zinc-600 text-right">Damaged</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-widest text-zinc-600 text-right pr-6">Stock</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-widest text-zinc-600"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-48 text-zinc-700 text-[10px] uppercase font-black">
                                    {loading ? "Decrypting assets..." : "Archway empty"}
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredData.map((item, idx) => (
                                <TableRow key={`${item.id}-${idx}`} className="border-white/5 hover:bg-blue-600/5 transition-colors h-16 group">
                                    <TableCell className="pl-6">
                                        <Checkbox
                                            checked={selectedItems.has(idx)}
                                            onCheckedChange={() => toggleSelectItem(idx)}
                                            className="border-white/20 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white"
                                        />
                                    </TableCell>
                                    <TableCell className="font-mono text-[10px] text-zinc-600">#{item.id}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center overflow-hidden">
                                                {item.image_url ? (
                                                    <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />
                                                ) : (
                                                    <Zap className="h-4 w-4 text-zinc-800" />
                                                )}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-white uppercase tracking-tighter text-xs">{item.name}</span>
                                                <span className="text-[9px] text-zinc-500 font-black uppercase tracking-widest">
                                                    {item.brand} • {item.color} • Sz {item.size}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className={`font-black uppercase tracking-widest text-xs ${item.damaged > 0 ? 'text-red-500' : 'text-zinc-700'}`}>
                                            {item.damaged > 0 ? item.damaged : '-'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <div className="flex flex-col items-end">
                                            <div className="flex items-center gap-2">
                                                {item.stock < 3 && (
                                                    <span className="text-[9px] text-red-500 font-bold animate-pulse uppercase tracking-wider">Low Stock</span>
                                                )}
                                                <span className={`font-black font-mono text-sm ${item.stock < 3 ? 'text-red-500' : 'text-white'}`}>{item.stock}</span>
                                            </div>
                                            <span className="text-[9px] text-blue-400 font-black uppercase tracking-widest">${item.price}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="w-[100px] text-right pr-6">
                                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-zinc-500 hover:text-blue-400 hover:bg-blue-600/10"
                                                onClick={() => {
                                                    setEditItem({ id: item.id, color: item.color });
                                                    setEditOpen(true);
                                                }}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-zinc-500 hover:text-zinc-200 hover:bg-white/5"
                                                onClick={() => {
                                                    setPrintItem(item);
                                                    setPrintOpen(true);
                                                }}
                                            >
                                                <Printer className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>


            <EditProductModal
                open={editOpen}
                onOpenChange={setEditOpen}
                modelId={editItem?.id || null}
                colorName={editItem?.color || null}
                onSuccess={fetchData}
            />

            <PrintBarcodeModal
                open={printOpen}
                onOpenChange={setPrintOpen}
                barcode={printItem?.barcode}
                name={printItem?.name || ""}
                brand={printItem?.brand || ""}
                size={printItem?.size || 0}
            />

            <BulkBarcodeModal
                open={bulkPrintOpen}
                onOpenChange={setBulkPrintOpen}
                items={selectedRows}
            />

            <BulkImageUploaderModal
                open={bulkImageOpen}
                onOpenChange={setBulkImageOpen}
                selectedItems={selectedRows}
                onSuccess={fetchData}
            />
        </div>
    );
}
