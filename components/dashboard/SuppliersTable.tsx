"use client";

import { useEffect, useState } from "react";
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
import {
    Plus,
    Search,
    MoreVertical,
    Phone,
    Mail,
    MapPin,
    AlertCircle,
    CheckCircle2,
    Calendar,
    ArrowUpRight,
    Pencil,
    Trash2
} from "lucide-react";
import { EditSupplierModal } from "./EditSupplierModal";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    FormMessage
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const supplierSchema = z.object({
    name: z.string().min(2, "Name is required"),
    phone: z.string().optional(),
    email: z.string().email().optional().or(z.literal("")),
    address: z.string().optional(),
});

type Supplier = {
    id: string;
    name: string;
    phone: string;
    email: string;
    address: string;
    created_at: string;
    total_due?: number;
};

export function SuppliersTable() {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);

    const form = useForm<z.infer<typeof supplierSchema>>({
        resolver: zodResolver(supplierSchema),
        defaultValues: {
            name: "",
            phone: "",
            email: "",
            address: "",
        },
    });

    async function fetchSuppliers() {
        setLoading(true);
        try {
            // Fetch suppliers and their total due from transactions
            const { data: suppliersData, error: sError } = await supabase
                .from('suppliers')
                .select(`
                    *,
                    supplier_transactions (
                        due_amount
                    )
                `);

            if (sError) throw sError;

            const processedData = (suppliersData || []).map(s => ({
                ...s,
                total_due: s.supplier_transactions?.reduce((acc: number, t: any) => acc + (t.due_amount || 0), 0) || 0
            }));

            setSuppliers(processedData);
        } catch (error) {
            console.error("Error fetching suppliers:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchSuppliers();
    }, []);

    async function onSubmit(values: z.infer<typeof supplierSchema>) {
        try {
            const { error } = await supabase
                .from('suppliers')
                .insert([values]);

            if (error) throw error;

            setIsAddOpen(false);
            form.reset();
            fetchSuppliers();
        } catch (error) {
            alert("Failed to add supplier");
        }
    }

    const filteredSuppliers = suppliers.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.phone?.includes(searchTerm)
    );

    const totalOutstandingDebt = suppliers.reduce((acc, s) => acc + (s.total_due || 0), 0);

    return (
        <div className="space-y-8">
            {/* Quick Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-zinc-950 border-white/5 overflow-hidden relative group hover:border-blue-500/20 transition-all duration-500 shadow-2xl">
                    <div className="absolute top-0 left-0 w-1 h-full bg-zinc-800 group-hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/5" />
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-[10px] items-center gap-2 uppercase font-black tracking-[0.2em] text-zinc-600">Active Suppliers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-white font-mono tracking-tighter">{suppliers.length}</div>
                    </CardContent>
                </Card>
                <Card className="bg-zinc-950 border-white/5 overflow-hidden relative group hover:border-red-500/20 transition-all duration-500 shadow-2xl">
                    <div className="absolute top-0 left-0 w-1 h-full bg-red-600 shadow-[0_0_15px_rgba(239,68,68,0.2)]" />
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-[10px] items-center gap-2 uppercase font-black tracking-[0.2em] text-red-500/80 flex">
                            <AlertCircle className="h-3 w-3" /> Outstanding Liability
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-white font-mono tracking-tighter">${totalOutstandingDebt.toFixed(2)}</div>
                    </CardContent>
                </Card>
                <Card className="bg-zinc-950 border-white/5 overflow-hidden relative group hover:border-indigo-500/20 transition-all duration-500 shadow-2xl">
                    <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600 shadow-lg shadow-indigo-500/5" />
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-[10px] items-center gap-2 uppercase font-black tracking-[0.2em] text-indigo-500/80 flex">
                            <CheckCircle2 className="h-3 w-3" /> Settled Accounts
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-white font-mono tracking-tighter">
                            {suppliers.filter(s => s.total_due === 0 && s.total_due !== undefined).length}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-600 group-hover:text-blue-500 transition-colors" />
                    <Input
                        placeholder="Search suppliers..."
                        className="pl-10 bg-zinc-950 border-white/5 text-white placeholder:text-zinc-700 focus:border-blue-500/50 transition-all rounded-xl h-11"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-widest h-11 px-6 rounded-xl shadow-lg transition-transform active:scale-95">
                            <Plus className="h-4 w-4 mr-2" /> Add Supplier
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-zinc-950 border-white/5 text-white rounded-3xl shadow-2xl sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-black uppercase tracking-tighter text-blue-500 italic">Add New Supplier</DialogTitle>
                            <DialogDescription className="text-zinc-600 text-[11px] uppercase tracking-widest font-medium">
                                Configure new supplier for inventory procurement.
                            </DialogDescription>
                        </DialogHeader>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 py-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Supplier Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Acme Footwear" {...field} className="bg-white/5 border-white/5 h-11 rounded-xl focus:border-blue-500/50 transition-all" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="phone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Phone</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="01XXX-XXXXXX" {...field} className="bg-white/5 border-white/5 h-11 rounded-xl focus:border-blue-500/50 transition-all" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Email Address</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="supplier@example.com" {...field} className="bg-white/5 border-white/5 h-11 rounded-xl focus:border-blue-500/50 transition-all" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <FormField
                                    control={form.control}
                                    name="address"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Address</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Store location..." {...field} className="bg-white/5 border-white/5 h-11 rounded-xl focus:border-blue-500/50 transition-all" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <DialogFooter className="pt-4">
                                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-[0.3em] w-full h-12 rounded-xl transition-all shadow-xl">Add Supplier</Button>
                                </DialogFooter>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="rounded-2xl border border-white/5 bg-zinc-950/50 overflow-hidden shadow-2xl">
                <Table>
                    <TableHeader className="bg-black">
                        <TableRow className="border-white/5 hover:bg-transparent">
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 pl-6 py-5">Entity Name</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Communication</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Status Badge</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 text-right py-5">Net Payable</TableHead>
                            <TableHead className="w-[100px] pr-6 py-5"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-20">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-700">Loading Suppliers...</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : filteredSuppliers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-20 text-zinc-700 text-[10px] uppercase font-black">No suppliers found.</TableCell>
                            </TableRow>
                        ) : (
                            filteredSuppliers.map((s) => (
                                <TableRow key={s.id} className="border-white/5 hover:bg-blue-600/5 transition-all duration-300 group h-24">
                                    <TableCell className="pl-6">
                                        <div className="flex flex-col">
                                            <span className="text-white font-bold uppercase tracking-tighter text-xs">{s.name}</span>
                                            <div className="flex items-center gap-1 text-[9px] text-zinc-600 uppercase mt-1 font-black">
                                                <Calendar className="h-3 w-3 text-blue-500/30" /> Active since {new Date(s.created_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-[10px] text-zinc-400 font-mono">
                                                <Phone className="h-3 w-3 text-blue-500/30" /> {s.phone || "N/A"}
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] text-zinc-400 font-mono">
                                                <Mail className="h-3 w-3 text-blue-500/30" /> {s.email || "N/A"}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {(s.total_due || 0) > 0 ? (
                                            <Badge variant="outline" className="bg-red-500/5 text-red-500 border-red-500/20 text-[9px] font-black tracking-widest px-2 py-1 rounded-lg">LIABILITY PENDING</Badge>
                                        ) : (
                                            <Badge variant="outline" className="bg-blue-500/5 text-blue-400 border-blue-500/20 text-[9px] font-black tracking-widest px-2 py-1 rounded-lg">CREDIT CLEARED</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className={`font-black text-lg tracking-tighter ${(s.total_due || 0) > 0 ? 'text-red-500' : 'text-zinc-700'}`}>
                                            ${(s.total_due || 0).toFixed(2)}
                                        </span>
                                    </TableCell>
                                    <TableCell className="pr-6">
                                        <div className="flex items-center gap-1 justify-end">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-9 w-9 text-zinc-600 hover:text-blue-400 hover:bg-blue-600/5 rounded-xl transition-all"
                                                onClick={() => {
                                                    setSelectedSupplierId(s.id);
                                                    setIsEditOpen(true);
                                                }}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-9 w-9 text-zinc-600 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all"
                                                onClick={() => {
                                                    setSelectedSupplierId(s.id);
                                                    setIsEditOpen(true);
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>


            <EditSupplierModal
                open={isEditOpen}
                onOpenChange={setIsEditOpen}
                supplierId={selectedSupplierId}
                onSuccess={fetchSuppliers}
            />
        </div>
    );
}
