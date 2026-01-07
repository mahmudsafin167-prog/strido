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
    UserCircle,
    Receipt,
    History
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface EditSupplierModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    supplierId: string | null;
    onSuccess: () => void;
}

export function EditSupplierModal({
    open,
    onOpenChange,
    supplierId,
    onSuccess
}: EditSupplierModalProps) {
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [confirmDelete, setConfirmDelete] = useState(false);

    // Form State
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const [transactions, setTransactions] = useState<any[]>([]);

    useEffect(() => {
        if (open && supplierId) {
            fetchSupplierDetails();
        } else {
            setConfirmDelete(false);
            setError(null);
        }
    }, [open, supplierId]);

    const fetchSupplierDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            // 1. Fetch Supplier Info
            const { data: supplier, error: sErr } = await supabase
                .from('suppliers')
                .select('*')
                .eq('id', supplierId)
                .single();

            if (sErr) throw sErr;

            if (supplier) {
                setName(supplier.name);
                setPhone(supplier.phone || "");
                setEmail(supplier.email || "");
                setAddress(supplier.address || "");
            }

            // 2. Fetch Transactions
            const { data: trans, error: tErr } = await supabase
                .from('supplier_transactions')
                .select('*')
                .eq('supplier_id', supplierId)
                .order('date', { ascending: false });

            if (tErr) throw tErr;
            setTransactions(trans || []);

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
            // 1. Update Supplier Info
            const { error: sErr } = await supabase
                .from("suppliers")
                .update({ name, phone, email, address })
                .eq('id', supplierId);

            if (sErr) throw sErr;

            // 2. Update Transactions (Paid Amounts)
            for (const trans of transactions) {
                const { error: tErr } = await supabase
                    .from('supplier_transactions')
                    .update({
                        paid_amount: parseFloat(trans.paid_amount.toString())
                    })
                    .eq('id', trans.id);
                if (tErr) throw tErr;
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
            const { error: delErr } = await supabase
                .from('suppliers')
                .delete()
                .eq('id', supplierId);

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

    const handleTransactionChange = (id: string, value: string) => {
        setTransactions(prev => prev.map(t => {
            if (t.id === id) {
                return { ...t, paid_amount: value };
            }
            return t;
        }));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] bg-zinc-950 border-white/10 text-white p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="text-2xl font-black uppercase tracking-tight">Edit Supplier</DialogTitle>
                    <DialogDescription className="text-zinc-500">
                        Update contact info, record payments, or remove this supplier relationship.
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="h-[400px] flex flex-col items-center justify-center gap-4">
                        <Loader2 className="h-10 w-10 text-gold animate-spin" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-700">Accessing Resource Node...</p>
                    </div>
                ) : (
                    <div className="flex flex-col">
                        <Tabs defaultValue="info" className="w-full">
                            <TabsList className="bg-black border-b border-white/5 w-full justify-start rounded-none px-6 h-14 gap-8">
                                <TabsTrigger value="info" className="data-[state=active]:bg-transparent data-[state=active]:text-gold border-b-2 border-transparent data-[state=active]:border-gold rounded-none px-0 font-black uppercase text-[10px] tracking-[0.2em] transition-all">
                                    <UserCircle className="h-4 w-4 mr-2" /> Node Profile
                                </TabsTrigger>
                                <TabsTrigger value="history" className="data-[state=active]:bg-transparent data-[state=active]:text-gold border-b-2 border-transparent data-[state=active]:border-gold rounded-none px-0 font-black uppercase text-[10px] tracking-[0.2em] transition-all">
                                    <History className="h-4 w-4 mr-2" /> Ledger History
                                </TabsTrigger>
                            </TabsList>

                            <div className="p-8 max-h-[450px] overflow-y-auto custom-scrollbar">
                                {error && (
                                    <Alert variant="destructive" className="mb-6 bg-red-500/5 border-red-500/10 text-red-500">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle className="text-[10px] font-black uppercase tracking-widest">Protocol Header Error</AlertTitle>
                                        <AlertDescription className="text-xs font-bold">{error}</AlertDescription>
                                    </Alert>
                                )}

                                <TabsContent value="info" className="space-y-6 mt-0 animate-in fade-in duration-500">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Legal Entity Name</Label>
                                        <Input
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="bg-zinc-950 border-white/5 h-12 rounded-xl focus:border-gold/50 transition-all text-white font-bold"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Secure Line</Label>
                                            <Input
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                className="bg-zinc-950 border-white/5 h-12 rounded-xl focus:border-gold/50 transition-all text-white font-mono"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Electronic Mail</Label>
                                            <Input
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="bg-zinc-950 border-white/5 h-12 rounded-xl focus:border-gold/50 transition-all text-white font-mono"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Operation Base</Label>
                                        <Input
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            className="bg-zinc-950 border-white/5 h-12 rounded-xl focus:border-gold/50 transition-all text-white"
                                        />
                                    </div>
                                </TabsContent>

                                <TabsContent value="history" className="space-y-4 mt-0 animate-in fade-in duration-500">
                                    <div className="rounded-2xl border border-white/5 overflow-hidden bg-black/40">
                                        <table className="w-full text-xs text-left">
                                            <thead className="bg-black text-[10px] uppercase font-black text-zinc-600">
                                                <tr>
                                                    <th className="px-6 py-4 tracking-widest">Memo ID</th>
                                                    <th className="px-6 py-4 tracking-widest">Total Value</th>
                                                    <th className="px-6 py-4 tracking-widest">Repayment</th>
                                                    <th className="px-6 py-4 text-right tracking-widest">Net Due</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5 text-zinc-300">
                                                {transactions.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={4} className="px-6 py-12 text-center text-zinc-700 uppercase font-black text-[10px] tracking-[0.2em] italic">No transaction records found in the vault.</td>
                                                    </tr>
                                                ) : transactions.map((t) => (
                                                    <tr key={t.id} className="hover:bg-white/5 transition-colors">
                                                        <td className="px-6 py-4">
                                                            <div className="flex flex-col">
                                                                <span className="font-black text-white uppercase tracking-tighter">{t.memo_number}</span>
                                                                <span className="text-[9px] text-zinc-600 font-bold mt-0.5">{new Date(t.date).toLocaleDateString()}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 font-black text-zinc-400 font-mono tracking-tighter">${t.total_amount.toFixed(2)}</td>
                                                        <td className="px-6 py-2">
                                                            <div className="relative group/input max-w-[100px]">
                                                                <Input
                                                                    type="number"
                                                                    value={t.paid_amount}
                                                                    onChange={(e) => handleTransactionChange(t.id, e.target.value)}
                                                                    className="h-9 bg-zinc-950 border-white/5 text-[11px] font-mono text-gold focus:border-gold/50 rounded-lg"
                                                                />
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-right pr-8">
                                                            <span className={`font-black font-mono text-sm tracking-tighter ${t.due_amount > 0 ? 'text-red-500' : 'text-gold'}`}>
                                                                ${(t.total_amount - (parseFloat(t.paid_amount) || 0)).toFixed(2)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </TabsContent>
                            </div>
                        </Tabs>

                        <DialogFooter className="p-8 bg-black border-t border-white/5 gap-4">
                            <div className="flex w-full justify-between items-center">
                                <Button
                                    variant="ghost"
                                    onClick={handleDelete}
                                    disabled={saving}
                                    className={`h-12 px-6 rounded-xl font-black uppercase text-[10px] tracking-[0.3em] transition-all shadow-lg ${confirmDelete ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse' : 'text-zinc-600 hover:text-red-500 hover:bg-red-500/5'
                                        }`}
                                >
                                    {confirmDelete ? (
                                        <span className="flex items-center gap-2 italic">Confirm Permanent Deletion?</span>
                                    ) : (
                                        <span className="flex items-center gap-2"><Trash2 className="h-4 w-4" /> Purge Entity</span>
                                    )}
                                </Button>

                                <div className="flex gap-4">
                                    <Button
                                        variant="outline"
                                        onClick={() => onOpenChange(false)}
                                        disabled={saving}
                                        className="h-12 px-8 rounded-xl border-white/5 bg-zinc-950 hover:bg-zinc-900 border-none text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 transition-all hover:text-white"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="h-12 px-10 rounded-xl bg-gold hover:bg-[#B08D26] text-[10px] font-black uppercase tracking-[0.3em] text-black shadow-xl transition-transform active:scale-95"
                                    >
                                        {saving ? (
                                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Synchronizing...</>
                                        ) : (
                                            <><Save className="mr-2 h-4 w-4" /> Commit Changes</>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </DialogFooter>
                    </div>
                )}

            </DialogContent>
        </Dialog>
    );
}
