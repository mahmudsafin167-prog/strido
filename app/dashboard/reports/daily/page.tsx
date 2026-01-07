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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";

export default function DailySalesPage() {
    const [sales, setSales] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchSales() {
            try {
                const { data, error } = await supabase
                    .from('sales')
                    .select('created_at, total_amount')
                    .order('created_at', { ascending: false });

                if (error) throw error;

                // Group by date
                const grouped = (data || []).reduce((acc: any, sale: any) => {
                    const date = new Date(sale.created_at).toLocaleDateString();
                    if (!acc[date]) acc[date] = { date, count: 0, total: 0 };
                    acc[date].count += 1;
                    acc[date].total += sale.total_amount;
                    return acc;
                }, {});

                setSales(Object.values(grouped));
            } catch (err) {
                console.error("Error fetching daily sales:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchSales();
    }, []);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-black text-white tracking-widest uppercase italic border-l-4 border-green-500 pl-4">Financial <span className="text-green-500 text-lg not-italic ml-2 opacity-50">Log</span></h1>
                <p className="text-zinc-500 mt-1 font-medium">Daily transaction summary and revenue tracking.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-zinc-950 border-white/5 overflow-hidden relative group hover:border-green-500/20 transition-all duration-500 shadow-2xl">
                    <div className="absolute top-0 left-0 w-1 h-full bg-green-600 shadow-lg shadow-green-500/5" />
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-[10px] items-center gap-2 uppercase font-black tracking-[0.2em] text-zinc-600 flex">
                            <Calendar className="h-4 w-4" /> Today's Volume
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-black text-white font-mono tracking-tighter">
                            ${sales.find((s: any) => s.date === new Date().toLocaleDateString())?.total.toFixed(2) || '0.00'}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="rounded-2xl border border-white/5 bg-zinc-950/50 overflow-hidden shadow-2xl">
                <Table>
                    <TableHeader className="bg-black">
                        <TableRow className="border-white/5 hover:bg-transparent">
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 pl-6 py-5">Date</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5 text-right">Transactions</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5 text-right pr-6">Total Revenue</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center h-48 text-zinc-700 text-[10px] uppercase font-black">
                                    Loading report...
                                </TableCell>
                            </TableRow>
                        ) : sales.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center h-48 text-zinc-700 text-[10px] uppercase font-black">
                                    No sales records found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            sales.map((day: any) => (
                                <TableRow key={day.date} className="border-white/5 hover:bg-green-500/5 transition-colors group">
                                    <TableCell className="font-mono text-zinc-400 pl-6 font-bold">{day.date}</TableCell>
                                    <TableCell className="text-right font-mono text-zinc-500">{day.count}</TableCell>
                                    <TableCell className="text-right pr-6 font-mono text-white font-black text-lg">
                                        ${day.total.toFixed(2)}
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
