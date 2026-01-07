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
import { Input } from "@/components/ui/input";
import { Search, User, Phone, ShoppingBag, DollarSign } from "lucide-react";

type CustomerSummary = {
    name: string;
    phone: string;
    totalOrders: number;
    totalSpent: number;
    lastPurchase: string;
};

export function CustomersTable() {
    const [customers, setCustomers] = useState<CustomerSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const fetchCustomers = useCallback(async () => {
        setLoading(true);
        try {
            // Aggregating customers from the sales table
            const { data: sales, error } = await supabase
                .from("sales")
                .select("customer_name, customer_phone, total_amount, created_at")
                .order('created_at', { ascending: false });

            if (error) {
                console.error("Error fetching sales for customers:", error);
            } else if (sales) {
                const customerMap = new Map<string, CustomerSummary>();

                sales.forEach((sale) => {
                    const phone = sale.customer_phone || "N/A";
                    const name = sale.customer_name || "Guest Customer";
                    const key = phone === "N/A" ? `${name}-${sale.created_at}` : phone;

                    if (customerMap.has(key)) {
                        const existing = customerMap.get(key)!;
                        existing.totalOrders += 1;
                        existing.totalSpent += Number(sale.total_amount);
                    } else {
                        customerMap.set(key, {
                            name,
                            phone,
                            totalOrders: 1,
                            totalSpent: Number(sale.total_amount),
                            lastPurchase: sale.created_at
                        });
                    }
                });

                setCustomers(Array.from(customerMap.values()));
            }
        } catch (err) {
            console.error("Unexpected error:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCustomers();
    }, [fetchCustomers]);

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search)
    );

    return (
        <div className="space-y-4">
            <div className="relative max-w-sm group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-600 group-hover:text-blue-500 transition-colors" />
                <Input
                    placeholder="Search by name or phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 bg-zinc-950 border-white/5 text-white placeholder:text-zinc-600 focus:border-blue-500/50 transition-all rounded-xl h-11"
                />
            </div>

            <div className="rounded-2xl border border-white/5 overflow-hidden bg-zinc-950/50 shadow-2xl">
                <Table>
                    <TableHeader className="bg-black">
                        <TableRow className="hover:bg-transparent border-white/5">
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 pl-6 py-5">Customer Profile</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Contact Details</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 text-center py-5">Engagement</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Capital Flow</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 text-right pr-6 py-5">Last Activity</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center h-48">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-700">Loading Customers...</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : filteredCustomers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center h-48 text-zinc-700 text-[10px] uppercase font-black">
                                    No records found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredCustomers.map((customer, idx) => (
                                <TableRow key={idx} className="border-white/5 hover:bg-blue-600/5 transition-all duration-300 group h-20">
                                    <TableCell className="pl-6">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-blue-600/10 border border-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-lg shadow-blue-500/5">
                                                <User className="h-5 w-5" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-white uppercase tracking-tighter text-xs">{customer.name}</span>
                                                <span className="text-[9px] text-zinc-500 font-black uppercase tracking-[0.1em]">PREMIUM TIER</span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-zinc-400 font-mono text-xs">
                                            <Phone className="h-3 w-3 text-blue-500/50" />
                                            {customer.phone}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant="outline" className="bg-black border-white/5 text-zinc-400 gap-1.5 px-3 h-7 rounded-lg text-[10px] font-black uppercase tracking-widest group-hover:border-blue-500/30 group-hover:text-blue-400 transition-colors">
                                            <ShoppingBag className="h-3 w-3" />
                                            {customer.totalOrders} Units
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-black text-blue-400 tracking-tighter text-sm">${customer.totalSpent.toFixed(2)}</span>
                                            <span className="text-[8px] text-zinc-600 font-black uppercase tracking-widest">Total Value</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <span className="text-zinc-500 font-bold text-[10px] uppercase tracking-widest">
                                            {new Date(customer.lastPurchase).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>

    );
}
