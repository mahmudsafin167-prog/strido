"use client";

import { useState, useCallback } from "react";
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
import {
    CloudUpload,
    X,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Image as ImageIcon,
    FileSearch,
    Zap
} from "lucide-react";

interface BulkImageUploaderModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedItems: Array<{
        id: string; // UUID
        name: string;
        color: string;
        brand: string;
        barcode: string;
    }>;
    onSuccess: () => void;
}

export function BulkImageUploaderModal({
    open,
    onOpenChange,
    selectedItems,
    onSuccess
}: BulkImageUploaderModalProps) {
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);


    // Group selected items by Color Variant (Model ID + Color Name)
    const variantsToUpdate = Array.from(new Set(selectedItems.map(item => `${String(item.id)}|${item.color}`)))
        .map(key => {
            const [id, color] = key.split('|');
            const item = selectedItems.find(i => String(i.id) === id && i.color === color);
            return {
                modelId: id,
                colorName: color,
                name: item?.name,
                brand: item?.brand,
                barcode: item?.barcode
            };
        })
        .filter(v => v.modelId && v.modelId !== 'undefined' && v.modelId !== 'NaN');


    const optimizeImage = (file: File): Promise<Blob> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.src = URL.createObjectURL(file);
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                const MAX_WIDTH = 1200;
                const MAX_HEIGHT = 1200;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);

                canvas.toBlob((blob) => {
                    resolve(blob || file);
                }, 'image/jpeg', 0.85);
            };
        });
    };

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        setStatus("Analyzing Studio Assets...");
        setError(null);
        setProgress(0);

        try {
            const totalFiles = files.length;
            let processedFiles = 0;

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const rawName = file.name.split('.')[0];

                // Advanced Filename Parsing (Auto-Match)
                const baseName = rawName.replace(/(_|-|\()\d+\)?$/, '').trim();

                // Match by Barcode (exact) or Model Name (partial)
                let targetIdx = variantsToUpdate.findIndex(v =>
                    v.barcode === baseName ||
                    v.name?.toLowerCase().trim() === baseName.toLowerCase().trim() ||
                    baseName.toLowerCase().startsWith(v.name?.toLowerCase().trim() || "UNDEFINED")
                );

                // Fallback: If 1-to-1 match by selection order
                if (targetIdx === -1 && files.length === variantsToUpdate.length) {
                    targetIdx = i;
                }

                if (targetIdx === -1) {
                    console.warn(`No match found for: ${file.name}. Skipping.`);
                    processedFiles++;
                    continue;
                }

                const variant = variantsToUpdate[targetIdx];

                // Validate variant has a valid modelId before proceeding
                if (!variant.modelId || variant.modelId === 'undefined' || variant.modelId === 'NaN') {
                    console.warn(`Invalid model ID for: ${file.name}. Skipping.`);
                    processedFiles++;
                    continue;
                }

                setStatus(`Optimizing: ${file.name}`);
                const optimizedBlob = await optimizeImage(file);

                const fileExt = file.name.split('.').pop();
                const timestamp = Date.now();
                const fileName = `${timestamp}-${variant.modelId}-${variant.colorName.replace(/\s+/g, '_')}-${i}.${fileExt}`;
                const filePath = `public/${fileName}`;


                const { error: uploadError } = await supabase.storage
                    .from('product-images')
                    .upload(filePath, optimizedBlob);

                if (uploadError) throw uploadError;

                const { data: publicUrlData } = supabase.storage
                    .from('product-images')
                    .getPublicUrl(filePath);

                const imageUrl = publicUrlData.publicUrl;

                // 1. Set as primary image if none exists or if it's the first file matched
                const { data: colorData } = await supabase
                    .from('colors')
                    .select('id, image_url')
                    .eq('model_id', variant.modelId)
                    .eq('color_name', variant.colorName)
                    .single();

                if (colorData) {
                    if (!colorData.image_url) {
                        await supabase
                            .from('colors')
                            .update({ image_url: imageUrl })
                            .eq('id', colorData.id);
                    }

                    // 2. Add to product_images table (Gallery)
                    // We assume this table exists now based on the migration
                    await supabase
                        .from('product_images')
                        .insert({
                            color_id: colorData.id,
                            image_url: imageUrl,
                            is_primary: !colorData.image_url
                        });
                }

                processedFiles++;
                setProgress((processedFiles / totalFiles) * 100);
            }

            setStatus("Sync Complete!");
            setTimeout(() => {
                onSuccess();
                onOpenChange(false);
                setUploading(false);
            }, 1500);

        } catch (err: any) {
            setError(err.message || "Encryption/Upload Failure");
            setUploading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px] bg-zinc-950 border-white/5 text-white shadow-2xl rounded-3xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 font-black uppercase tracking-tighter text-xl italic text-gold">
                        <Zap className="h-6 w-6 fill-current" />
                        Studio Sync <span className="text-[10px] not-italic text-zinc-600 ml-1">TERMINAL</span>
                    </DialogTitle>
                    <DialogDescription className="text-zinc-600 font-medium text-[11px] uppercase tracking-widest">
                        Matching assets for <strong>{variantsToUpdate.length}</strong> variants via Barcode protocol.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-6 space-y-6">
                    {!uploading ? (
                        <div className="relative group">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleUpload}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                            <div className="border-2 border-dashed border-white/5 rounded-3xl p-12 flex flex-col items-center justify-center gap-4 group-hover:bg-gold/5 group-hover:border-gold/30 transition-all duration-500 bg-zinc-900/20">
                                <div className="h-20 w-20 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-2xl">
                                    <CloudUpload className="h-9 w-9 text-zinc-700 group-hover:text-gold transition-colors" />
                                </div>
                                <div className="text-center">
                                    <p className="font-black uppercase text-[10px] tracking-[0.3em] text-zinc-500 group-hover:text-gold transition-colors">Initialize Studio Drop</p>
                                    <p className="text-[8px] text-zinc-700 mt-2 uppercase font-black tracking-widest">Supports: JPG, PNG, WEBP</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6 py-8 border border-white/5 rounded-3xl bg-zinc-900/20 px-8">
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col gap-1">
                                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-gold animate-pulse">Encryption in Progress</span>
                                    <span className="text-[10px] font-bold text-zinc-400 truncate max-w-[220px]">{status}</span>
                                </div>
                                <span className="text-3xl font-black italic text-zinc-800">{Math.round(progress)}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden border border-white/5">
                                <div
                                    className="h-full bg-gradient-to-r from-gold via-[#FFD700] to-gold-muted transition-all duration-500 shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/10 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <p className="text-[9px] font-black uppercase text-red-500 tracking-widest">Handshake Failure</p>
                                <p className="text-[10px] text-red-400/80 leading-relaxed font-bold">{error}</p>
                            </div>
                        </div>
                    )}

                    {status === "Sync Complete!" && (
                        <div className="p-4 rounded-2xl bg-gold/10 border border-gold/10 flex items-center gap-4 animate-in zoom-in duration-500">
                            <div className="h-12 w-12 rounded-xl bg-gold flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                                <CheckCircle2 className="h-6 w-6 text-black" />
                            </div>
                            <div className="space-y-0.5">
                                <p className="text-[11px] font-black uppercase text-gold tracking-widest">Vault Updated</p>
                                <p className="text-[9px] text-zinc-500 uppercase font-black">All assets synchronized successfully.</p>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="border-t border-white/5 p-6 pt-6">
                    <Button
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                        disabled={uploading}
                        className="w-full h-12 rounded-2xl text-zinc-600 hover:text-white hover:bg-white/5 uppercase text-[10px] font-black tracking-[0.4em] transition-all"
                    >
                        Exit Terminal
                    </Button>
                </DialogFooter>
            </DialogContent>

        </Dialog>
    );
}
