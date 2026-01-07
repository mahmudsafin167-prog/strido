"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Loader2,
    Save,
    Trash2,
    AlertTriangle,
    Image as ImageIcon,
    Settings2,
    Boxes
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface EditProductModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    modelId: string | null;
    colorName: string | null;
    onSuccess: () => void;
}

export function EditProductModal({
    open,
    onOpenChange,
    modelId,
    colorName,
    onSuccess
}: EditProductModalProps) {
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [confirmDelete, setConfirmDelete] = useState(false);

    // Form State
    const [name, setName] = useState("");
    const [brand, setBrand] = useState("");
    const [price, setPrice] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [sizes, setSizes] = useState<any[]>([]);

    useEffect(() => {
        if (open && modelId && colorName) {
            fetchProductDetails();
        } else {
            // Reset state
            setConfirmDelete(false);
            setError(null);
        }
    }, [open, modelId, colorName]);

    const fetchProductDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            const { data: models, error: mErr } = await supabase
                .from('models')
                .select(`
                    id,
                    name,
                    brand,
                    sale_price,
                    colors (
                        id,
                        color_name,
                        image_url,
                        sizes (
                            id,
                            size_value,
                            stock_quantity,
                            cost_price,
                            damaged_quantity
                        )
                    )
                `)
                .eq('id', modelId)
                .single();

            if (mErr) throw mErr;

            if (models) {
                setName(models.name);
                setBrand(models.brand);
                setPrice(models.sale_price.toString());

                const color = models.colors.find((c: any) => c.color_name === colorName);
                if (color) {
                    setImageUrl(color.image_url || "");
                    setSizes(color.sizes.sort((a: any, b: any) => a.size_value - b.size_value));
                }
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        try {
            // 1. Update Model Info
            const { error: modelErr } = await supabase
                .from("models")
                .update({
                    name,
                    brand,
                    sale_price: parseFloat(price)
                })
                .eq('id', modelId);

            if (modelErr) throw modelErr;

            // 2. Update Color Image
            const { data: colorData } = await supabase
                .from('colors')
                .select('id')
                .eq('model_id', modelId)
                .eq('color_name', colorName)
                .single();

            if (colorData) {
                const { error: colorErr } = await supabase
                    .from('colors')
                    .update({ image_url: imageUrl })
                    .eq('id', colorData.id);
                if (colorErr) throw colorErr;
            }

            // 3. Update Sizes (Bulk update)
            for (const size of sizes) {
                const { error: sizeErr } = await supabase
                    .from('sizes')
                    .update({
                        stock_quantity: parseInt(size.stock_quantity.toString()),
                        cost_price: parseFloat(size.cost_price.toString()),
                        damaged_quantity: size.damaged_quantity ? parseInt(size.damaged_quantity.toString()) : 0
                    })
                    .eq('id', size.id);
                if (sizeErr) throw sizeErr;
            }

            onSuccess();
            onOpenChange(false);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirmDelete) {
            setConfirmDelete(true);
            return;
        }

        setSaving(true);
        try {
            // Deleting a model will cascade delete colors and sizes due to FK constraints (usually)
            // But we can be explicit if needed. 
            const { error: delErr } = await supabase
                .from('models')
                .delete()
                .eq('id', modelId);

            if (delErr) throw delErr;

            onSuccess();
            onOpenChange(false);
        } catch (err: any) {
            setError(err.message);
            setConfirmDelete(false);
        } finally {
            setSaving(false);
        }
    };

    const handleSizeChange = (id: string, field: string, value: string) => {
        setSizes(prev => prev.map(s => {
            if (s.id === id) {
                return { ...s, [field]: value };
            }
            return s;
        }));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] bg-zinc-950 border-white/10 text-white p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="text-2xl font-black uppercase tracking-tight">Edit Product</DialogTitle>
                    <DialogDescription className="text-zinc-500">
                        Customize details, adjust stock, or remove this entry from your collection.
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="h-[400px] flex flex-col items-center justify-center gap-4">
                        <div className="h-12 w-12 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700">Loading Product Details...</p>
                    </div>
                ) : (
                    <div className="flex flex-col">
                        <Tabs defaultValue="general" className="w-full">
                            <TabsList className="bg-black border-b border-white/5 w-full justify-start rounded-none px-6 h-14 gap-8">
                                <TabsTrigger value="general" className="data-[state=active]:bg-transparent data-[state=active]:text-blue-400 border-b-2 border-transparent data-[state=active]:border-blue-500 rounded-none px-0 font-black uppercase text-[10px] tracking-[0.2em] transition-all">
                                    <Settings2 className="h-3.5 w-3.5 mr-2" /> General
                                </TabsTrigger>
                                <TabsTrigger value="inventory" className="data-[state=active]:bg-transparent data-[state=active]:text-blue-400 border-b-2 border-transparent data-[state=active]:border-blue-500 rounded-none px-0 font-black uppercase text-[10px] tracking-[0.2em] transition-all">
                                    <Boxes className="h-3.5 w-3.5 mr-2" /> Inventory
                                </TabsTrigger>
                                <TabsTrigger value="media" className="data-[state=active]:bg-transparent data-[state=active]:text-blue-400 border-b-2 border-transparent data-[state=active]:border-blue-500 rounded-none px-0 font-black uppercase text-[10px] tracking-[0.2em] transition-all">
                                    <ImageIcon className="h-3.5 w-3.5 mr-2" /> Media
                                </TabsTrigger>
                            </TabsList>

                            <div className="p-8 max-h-[500px] overflow-y-auto custom-scrollbar bg-black">
                                {error && (
                                    <Alert variant="destructive" className="mb-6 bg-red-500/10 border-red-500/20 text-red-400 rounded-xl">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle className="text-[10px] font-black uppercase tracking-widest">Error Ocurred</AlertTitle>
                                        <AlertDescription className="text-xs font-bold">{error}</AlertDescription>
                                    </Alert>
                                )}

                                <TabsContent value="general" className="space-y-8 mt-0">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Product Name</Label>
                                            <Input
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                className="bg-zinc-950 border-white/5 focus:border-blue-500/50 transition-all rounded-xl h-12 text-sm font-bold"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Brand</Label>
                                            <Input
                                                value={brand}
                                                onChange={(e) => setBrand(e.target.value)}
                                                className="bg-zinc-950 border-white/5 focus:border-blue-500/50 transition-all rounded-xl h-12 text-sm font-bold uppercase tracking-widest"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Sale Price</Label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 font-mono font-black">$</span>
                                            <Input
                                                type="number"
                                                value={price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                className="bg-zinc-950 border-white/5 focus:border-blue-500/50 transition-all rounded-xl h-12 text-lg font-black font-mono pl-8 text-white"
                                            />
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="inventory" className="space-y-4 mt-0">
                                    <div className="rounded-2xl border border-white/5 overflow-hidden bg-zinc-950 shadow-inner">
                                        <table className="w-full text-xs text-left">
                                            <thead className="bg-black text-[9px] uppercase font-black text-zinc-600 border-b border-white/5">
                                                <tr>
                                                    <th className="px-6 py-4 tracking-[0.2em]">Size</th>
                                                    <th className="px-6 py-4 tracking-[0.2em]">Cost Price</th>
                                                    <th className="px-6 py-4 tracking-[0.2em] text-right">Damaged Qty</th>
                                                    <th className="px-6 py-4 text-right tracking-[0.2em]">Stock Quantity</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {sizes.map((s) => (
                                                    <tr key={s.id} className="hover:bg-blue-600/5 transition-colors group">
                                                        <td className="px-6 py-4 font-black text-white uppercase text-sm tracking-tighter group-hover:text-blue-400 transition-colors">{s.size_value}</td>
                                                        <td className="px-6 py-2">
                                                            <div className="relative w-28">
                                                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-600 text-[10px]">$</span>
                                                                <Input
                                                                    type="number"
                                                                    value={s.cost_price}
                                                                    onChange={(e) => handleSizeChange(s.id, 'cost_price', e.target.value)}
                                                                    className="h-9 w-full bg-black border-white/5 text-[11px] font-mono font-bold pl-5 rounded-lg focus:border-blue-500/30"
                                                                />
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-2 text-right">
                                                            <Input
                                                                type="number"
                                                                value={s.damaged_quantity || 0}
                                                                onChange={(e) => handleSizeChange(s.id, 'damaged_quantity', e.target.value)}
                                                                className="h-9 w-20 ml-auto bg-black border-white/5 text-right font-mono text-[11px] font-bold rounded-lg focus:border-red-500/30 text-white"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-2 text-right">
                                                            <Input
                                                                type="number"
                                                                value={s.stock_quantity}
                                                                onChange={(e) => handleSizeChange(s.id, 'stock_quantity', e.target.value)}
                                                                className="h-9 w-24 ml-auto bg-black border-white/5 text-right font-mono text-[11px] font-bold rounded-lg focus:border-blue-500/30 text-white"
                                                            />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </TabsContent>

                                <TabsContent value="media" className="space-y-6 mt-0">
                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Image URL</Label>
                                        <Input
                                            value={imageUrl}
                                            onChange={(e) => setImageUrl(e.target.value)}
                                            placeholder="https://images.unsplash.com/..."
                                            className="bg-zinc-950 border-white/5 focus:border-blue-500/50 transition-all rounded-xl h-12 text-xs font-mono"
                                        />
                                    </div>
                                    {imageUrl && (
                                        <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-white/5 bg-zinc-950 relative group">
                                            <img src={imageUrl} alt="Preview" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                    )}
                                </TabsContent>
                            </div>
                        </Tabs>

                        <DialogFooter className="p-8 bg-black border-t border-white/5 flex-col sm:flex-row gap-4">
                            <Button
                                variant="ghost"
                                onClick={handleDelete}
                                disabled={saving}
                                className={`h-14 px-8 rounded-xl font-black uppercase text-[10px] tracking-[0.2em] transition-all flex-1 sm:flex-none ${confirmDelete ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-900/20' : 'text-zinc-700 hover:text-red-500 hover:bg-red-500/5'
                                    }`}
                            >
                                {confirmDelete ? (
                                    <span className="flex items-center gap-2 italic">Confirm Delete</span>
                                ) : (
                                    <span className="flex items-center gap-2"><Trash2 className="h-4 w-4" /> Delete Product</span>
                                )}
                            </Button>

                            <div className="flex gap-4 flex-1">
                                <Button
                                    variant="outline"
                                    onClick={() => onOpenChange(false)}
                                    disabled={saving}
                                    className="h-14 px-8 rounded-xl border-white/5 bg-zinc-950 hover:bg-zinc-900 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600 flex-1 hover:text-white transition-all"
                                >
                                    Abort
                                </Button>
                                <Button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="h-14 px-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-blue-500/10 flex-1 transition-all active:scale-95"
                                >
                                    {saving ? (
                                        <><div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" /> Saving...</>
                                    ) : (
                                        <><Save className="mr-2 h-4 w-4" /> Save Changes</>
                                    )}
                                </Button>
                            </div>
                        </DialogFooter>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
