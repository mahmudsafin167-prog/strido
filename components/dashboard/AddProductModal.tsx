"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, Trash2, Loader2, Zap } from "lucide-react";
import { supabase } from "@/lib/supabase";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const productSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    brand: z.string().min(2, "Brand is required."),
    price: z.coerce.number().min(0.01, "Sale price must be greater than 0."),
    supplier_id: z.string().min(1, "Supplier is required."),
    memo_number: z.string().min(1, "Memo number is required."),
    total_bill: z.coerce.number().min(0, "Total bill must be 0 or more."),
    paid_amount: z.coerce.number().min(0, "Paid amount must be 0 or more."),
    variants: z.array(
        z.object({
            color: z.string().min(1, "Color is required."),
            image: z.any().optional(),
            sizes: z.array(
                z.object({
                    size: z.coerce.number().min(1, "Size is required."),
                    stock: z.coerce.number().min(0, "Stock cannot be negative."),
                    cost_price: z.coerce.number().min(0, "Cost cannot be negative."),
                })
            ).min(1, "At least one size is required."),
        })
    ).min(1, "At least one color variant is required."),
});

type Supplier = { id: string, name: string };

export function AddProductModal({ onSuccess }: { onSuccess?: () => void }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);

    const form = useForm<z.infer<typeof productSchema>>({
        resolver: zodResolver(productSchema) as any,
        defaultValues: {
            name: "",
            brand: "",
            price: 0,
            supplier_id: "",
            memo_number: "",
            total_bill: 0,
            paid_amount: 0,
            variants: [{ color: "", sizes: [{ size: 39, stock: 1, cost_price: 0 }] }],
        },
    });

    const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
        control: form.control,
        name: "variants",
    });

    useEffect(() => {
        if (open) {
            fetchSuppliers();
        }
    }, [open]);

    const fetchSuppliers = async () => {
        const { data } = await supabase.from('suppliers').select('id, name').order('name');
        setSuppliers(data || []);
    };

    async function onSubmit(values: z.infer<typeof productSchema>) {
        setLoading(true);
        try {
            // 1. Insert Model
            const { data: modelData, error: modelError } = await supabase
                .from("models")
                .insert({
                    name: values.name,
                    brand: values.brand,
                    sale_price: values.price,
                })
                .select()
                .single();

            if (modelError) throw new Error("Model Creation Failed: " + modelError.message);
            const modelId = modelData.id;

            // 2. Create Supplier Transaction
            const { error: transError } = await supabase
                .from('supplier_transactions')
                .insert({
                    supplier_id: values.supplier_id,
                    memo_number: values.memo_number,
                    total_amount: values.total_bill,
                    paid_amount: values.paid_amount,
                });

            if (transError) throw new Error("Supplier Transaction Failed: " + transError.message);

            // 3. Iterate Variants (Colors)
            for (const variant of values.variants) {
                let imageUrl = null;

                if (variant.image && variant.image.length > 0) {
                    const file = variant.image[0];
                    const fileExt = file.name.split('.').pop();
                    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
                    const filePath = `public/${fileName}`;

                    const { error: uploadError } = await supabase.storage
                        .from('product-images')
                        .upload(filePath, file, { cacheControl: '3600', upsert: false });

                    if (!uploadError) {
                        const { data: publicUrlData } = supabase.storage
                            .from('product-images')
                            .getPublicUrl(filePath);
                        imageUrl = publicUrlData.publicUrl;
                    }
                }

                const { data: colorData, error: colorError } = await supabase
                    .from("colors")
                    .insert({
                        model_id: modelId,
                        color_name: variant.color,
                        image_url: imageUrl
                    })
                    .select()
                    .single();

                if (colorError) throw new Error("Color Creation Failed: " + colorError.message);
                const colorId = colorData.id;

                // 4. Iterate Sizes
                const { data: settings } = await supabase.from('settings').select('barcode_preferences').single();
                const autoGen = settings?.barcode_preferences?.auto_gen ?? true;

                const sizeInserts = variant.sizes.map(s => {
                    const barcode = autoGen
                        ? Math.floor(10000000 + Math.random() * 90000000).toString()
                        : ""; // Empty if manual (user will need to edit later or we'd need another field)
                    return {
                        color_id: colorId,
                        size_value: s.size,
                        stock_quantity: s.stock,
                        cost_price: s.cost_price,
                        barcode: barcode
                    };
                });

                const { error: sizeError } = await supabase
                    .from("sizes")
                    .insert(sizeInserts);

                if (sizeError) throw new Error("Size Creation Failed: " + sizeError.message);
            }

            form.reset();
            setOpen(false);
            if (onSuccess) onSuccess();

        } catch (error: any) {
            console.error("Submission error:", error);
            alert(error.message || "Failed to add product");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-500 text-white">
                    <Plus className="mr-2 h-4 w-4" /> Add Product
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px] bg-zinc-950 border-white/10 text-white max-h-[90vh] flex flex-col p-0">
                <DialogHeader className="p-6 border-b border-white/10">
                    <DialogTitle>Add New Product Entry</DialogTitle>
                    <DialogDescription className="text-zinc-400">
                        Record new stock entry with supplier and variant details.
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 p-6">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            {/* Model Details */}
                            <div className="grid grid-cols-3 gap-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Design/Model Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Air Max 90" {...field} className="bg-white/5 border-white/10" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="brand"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Brand</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Nike" {...field} className="bg-white/5 border-white/10" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="price"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Sale Price ($)</FormLabel>
                                            <FormControl>
                                                <Input type="number" step="0.01" {...field} className="bg-white/5 border-white/10" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <Separator className="bg-white/10" />

                            {/* Supplier & Memo Section */}
                            <div className="bg-blue-500/5 p-4 rounded-xl border border-blue-500/20 space-y-4">
                                <h3 className="text-sm font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
                                    <Zap className="h-4 w-4 fill-blue-400" /> Supplier & Stock Entry Info
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="supplier_id"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Select Supplier</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="bg-white/5 border-white/10">
                                                            <SelectValue placeholder="Choose a supplier" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent className="bg-zinc-900 border-white/10 text-white">
                                                        {suppliers.map(s => (
                                                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="memo_number"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Memo Number</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="e.g. MEM-001" {...field} className="bg-white/5 border-white/10" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="total_bill"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Total Bill ($)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" step="0.01" {...field} className="bg-white/5 border-white/10" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="paid_amount"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Paid Amount ($)</FormLabel>
                                                <FormControl>
                                                    <Input type="number" step="0.01" {...field} className="bg-white/5 border-white/10" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            <Separator className="bg-white/10" />

                            {/* Variants Section */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-lg">Colors & Sizes</h3>
                                    <Button type="button" variant="secondary" size="sm" onClick={() => appendVariant({ color: "", sizes: [{ size: 39, stock: 1, cost_price: 0 }] })}>
                                        <Plus className="h-4 w-4 mr-1" /> Add Color Variant
                                    </Button>
                                </div>

                                {variantFields.map((variant, index) => (
                                    <div key={variant.id} className="p-4 rounded-lg border border-white/10 bg-white/5 space-y-4">
                                        <div className="flex items-end gap-3">
                                            <FormField
                                                control={form.control}
                                                name={`variants.${index}.color`}
                                                render={({ field }) => (
                                                    <FormItem className="flex-1">
                                                        <FormLabel>Color</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g. Red/Black" {...field} className="bg-zinc-900 border-white/10" />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name={`variants.${index}.image`}
                                                render={({ field: { value, onChange, ...fieldProps } }) => (
                                                    <FormItem className="flex-1">
                                                        <FormLabel>Variant Image</FormLabel>
                                                        <FormControl>
                                                            <Input
                                                                {...fieldProps}
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={(e) => onChange(e.target.files)}
                                                                className="bg-zinc-900 border-white/10 file:text-white"
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <Button type="button" variant="ghost" size="icon" className="text-red-400 hover:text-red-300 hover:bg-red-400/10" onClick={() => removeVariant(index)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>

                                        <NestedSizeList nestIndex={index} control={form.control} />
                                    </div>
                                ))}
                            </div>

                            <DialogFooter className="pt-4 border-t border-white/10 bg-zinc-950 sticky bottom-0">
                                <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-500 min-w-[150px]">
                                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Complete Stock Entry
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}

function NestedSizeList({ nestIndex, control }: { nestIndex: number, control: any }) {
    const { fields, append, remove, replace } = useFieldArray({
        control,
        name: `variants.${nestIndex}.sizes`
    });

    const setSixPairs = () => {
        const sizes = [39, 40, 41, 42, 43, 44];
        replace(sizes.map(s => ({ size: s, stock: 1, cost_price: 0 })));
    };

    return (
        <div className="space-y-3 pl-4 border-l-2 border-white/10 pt-2 pb-2">
            <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Sizes & Individual Stock</p>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-[10px] bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20"
                    onClick={setSixPairs}
                >
                    <Zap className="h-3 w-3 mr-1 fill-blue-400" /> Quick-Set 6 Pairs (39-44)
                </Button>
            </div>

            <div className="grid grid-cols-1 gap-2">
                {fields.map((item, k) => (
                    <div key={item.id} className="flex items-center gap-2">
                        <FormField
                            control={control}
                            name={`variants.${nestIndex}.sizes.${k}.size`}
                            render={({ field }) => (
                                <FormItem className="flex-1">
                                    <FormControl>
                                        <div className="flex items-center bg-zinc-900 border border-white/5 rounded-md px-2 h-8">
                                            <span className="text-[10px] text-zinc-500 mr-2 uppercase">Size</span>
                                            <Input type="number" {...field} className="h-6 border-none bg-transparent p-0 focus-visible:ring-0 text-white font-mono" />
                                        </div>
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={control}
                            name={`variants.${nestIndex}.sizes.${k}.stock`}
                            render={({ field }) => (
                                <FormItem className="flex-1">
                                    <FormControl>
                                        <div className="flex items-center bg-zinc-900 border border-white/5 rounded-md px-2 h-8">
                                            <span className="text-[10px] text-zinc-500 mr-2 uppercase">Qty</span>
                                            <Input type="number" {...field} className="h-6 border-none bg-transparent p-0 focus-visible:ring-0 text-white font-mono" />
                                        </div>
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={control}
                            name={`variants.${nestIndex}.sizes.${k}.cost_price`}
                            render={({ field }) => (
                                <FormItem className="flex-1">
                                    <FormControl>
                                        <div className="flex items-center bg-zinc-900 border border-white/5 rounded-md px-2 h-8">
                                            <span className="text-[10px] text-zinc-500 mr-2 uppercase">Cost</span>
                                            <Input type="number" step="0.01" {...field} className="h-6 border-none bg-transparent p-0 focus-visible:ring-0 text-white font-mono" />
                                        </div>
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-red-400" onClick={() => remove(k)}>
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                ))}
            </div>

            <Button type="button" variant="link" size="sm" className="px-0 text-blue-400 h-auto text-xs" onClick={() => append({ size: 40, stock: 1, cost_price: 0 })}>
                + Add Single Size
            </Button>
        </div>
    );
}
