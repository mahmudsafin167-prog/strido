"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileUp, Loader2, AlertCircle, CheckCircle2, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

type Supplier = { id: string, name: string };

export function BulkImportModal({ onSuccess }: { onSuccess?: () => void }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [selectedSupplierId, setSelectedSupplierId] = useState<string>("");
    const [memoNumber, setMemoNumber] = useState<string>("");

    useEffect(() => {
        if (open) {
            fetchSuppliers();
        }
    }, [open]);

    const fetchSuppliers = async () => {
        const { data } = await supabase.from('suppliers').select('id, name').order('name');
        setSuppliers(data || []);
    };

    const handleDownloadTemplate = () => {
        const headers = "Name,Brand,Price,Color,Size,Stock,CostPrice\n";
        const sample = "Air Max 90,Nike,120,Black,42,10,80\nAir Max 90,Nike,120,Black,43,5,80";
        const blob = new Blob([headers + sample], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'inventory_template.csv';
        a.click();
    };

    const handleImport = async () => {
        if (!file) return;
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const text = await file.text();
            const lines = text.split('\n').map(l => l.trim()).filter(l => l);
            if (lines.length < 2) throw new Error("CSV file is empty or missing data.");

            const headers = lines[0].split(',').map(h => h.trim().replace(/\s/g, '').toLowerCase());
            const dataRows = lines.slice(1);

            let importedCount = 0;
            let totalBatchCost = 0;
            const modelsCache: Record<string, number> = {};
            const colorsCache: Record<string, number> = {};

            for (const row of dataRows) {
                const values = row.split(',').map(v => v.trim());
                const rowData: any = {};
                headers.forEach((h, i) => rowData[h] = values[i]);

                const { name, brand, price, color, size, stock, costprice } = rowData;

                if (!name || !brand || !price || !color || !size) continue;

                // 1. Get or Create Model
                const modelKey = `${name}-${brand}`;
                let modelId = modelsCache[modelKey];

                if (!modelId) {
                    const { data: existingModel } = await supabase
                        .from('models')
                        .select('id')
                        .eq('name', name)
                        .eq('brand', brand)
                        .single();

                    if (existingModel) {
                        modelId = existingModel.id;
                    } else {
                        const { data: newModel, error: mErr } = await supabase
                            .from('models')
                            .insert({ name, brand, sale_price: parseFloat(price) })
                            .select('id')
                            .single();
                        if (mErr) throw mErr;
                        modelId = newModel.id;
                    }
                    modelsCache[modelKey] = modelId;
                }

                // 2. Get or Create Color
                const colorKey = `${modelId}-${color}`;
                let colorId = colorsCache[colorKey];

                if (!colorId) {
                    const { data: existingColor } = await supabase
                        .from('colors')
                        .select('id')
                        .eq('model_id', modelId)
                        .eq('color_name', color)
                        .single();

                    if (existingColor) {
                        colorId = existingColor.id;
                    } else {
                        const { data: newColor, error: cErr } = await supabase
                            .from('colors')
                            .insert({ model_id: modelId, color_name: color })
                            .select('id')
                            .single();
                        if (cErr) throw cErr;
                        colorId = newColor.id;
                    }
                    colorsCache[colorKey] = colorId;
                }

                // 3. Create Size Entry
                const { data: settings } = await supabase.from('settings').select('barcode_preferences').single();
                const autoGen = settings?.barcode_preferences?.auto_gen ?? true;
                const barcode = autoGen ? Math.floor(10000000 + Math.random() * 90000000).toString() : "";
                const { error: sErr } = await supabase
                    .from('sizes')
                    .insert({
                        color_id: colorId,
                        size_value: parseInt(size),
                        stock_quantity: parseInt(stock || "0"),
                        cost_price: parseFloat(costprice || "0"),
                        barcode: barcode
                    });

                if (sErr) console.error("Error inserting size:", sErr);
                else {
                    importedCount++;
                    totalBatchCost += (parseFloat(costprice || "0") * parseInt(stock || "0"));
                }
            }

            // 4. Create Supplier Transaction if details provided
            if (selectedSupplierId && memoNumber && importedCount > 0) {
                const { error: transErr } = await supabase
                    .from('supplier_transactions')
                    .insert({
                        supplier_id: selectedSupplierId,
                        memo_number: memoNumber,
                        total_amount: totalBatchCost,
                        paid_amount: 0, // Bulk import assumes pending payment or full credit for now
                    });
                if (transErr) console.error("Error creating supplier transaction:", transErr);
            }

            setSuccess(`Successfully imported ${importedCount} stock items.`);
            if (onSuccess) onSuccess();
            setFile(null);
        } catch (err: any) {
            setError(err.message || "An error occurred during import.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="border-zinc-700 hover:bg-zinc-800 text-zinc-300">
                    <FileUp className="mr-2 h-4 w-4" /> Import CSV
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px] bg-zinc-950 border-white/10 text-white">
                <DialogHeader>
                    <DialogTitle>Bulk Inventory Import</DialogTitle>
                    <DialogDescription className="text-zinc-400">
                        Upload a CSV file to add multiple designs, colors, and sizes at once.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-500/5 border border-blue-500/10 text-xs">
                        <span className="text-zinc-300">Download the recommended template first.</span>
                        <Button variant="link" size="sm" className="h-auto p-0 text-blue-400" onClick={handleDownloadTemplate}>
                            <Download className="h-3 w-3 mr-1" /> Template
                        </Button>
                    </div>

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Supplier (Optional)</label>
                                <Select onValueChange={setSelectedSupplierId} value={selectedSupplierId}>
                                    <SelectTrigger className="bg-zinc-900 border-white/10 text-white">
                                        <SelectValue placeholder="Link to supplier" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-zinc-900 border-white/10 text-white">
                                        {suppliers.map(s => (
                                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Memo Number</label>
                                <Input
                                    placeholder="e.g. BULK-001"
                                    value={memoNumber}
                                    onChange={(e) => setMemoNumber(e.target.value)}
                                    className="bg-zinc-900 border-white/10 text-white"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Select CSV File</label>
                            <Input
                                type="file"
                                accept=".csv"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="bg-zinc-900 border-white/10 text-zinc-300 file:text-white"
                            />
                        </div>
                    </div>

                    {error && (
                        <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-400">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Import Error</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {success && (
                        <Alert className="bg-green-500/10 border-green-500/20 text-green-400 font-medium">
                            <CheckCircle2 className="h-4 w-4" />
                            <AlertDescription>{success}</AlertDescription>
                        </Alert>
                    )}
                </div>

                <DialogFooter>
                    <Button
                        onClick={handleImport}
                        disabled={loading || !file}
                        className="w-full bg-blue-600 hover:bg-blue-500"
                    >
                        {loading ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
                        ) : (
                            "Start Import"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
