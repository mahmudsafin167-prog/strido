"use client";

import { Button } from "@/components/ui/button";
import { Plus, Percent } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

export default function DiscountsPage() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-widest uppercase italic border-l-4 border-violet-500 pl-4">Product <span className="text-violet-500 text-lg not-italic ml-2 opacity-50">Discounts</span></h1>
                    <p className="text-zinc-500 mt-1 font-medium">Apply automated discounts to specific products or categories.</p>
                </div>
                <Button className="bg-violet-600 hover:bg-violet-700 text-white font-black uppercase tracking-widest text-[10px] h-10 px-6 rounded-xl">
                    <Plus className="h-4 w-4 mr-2" /> New Rule
                </Button>
            </div>

            <div className="rounded-2xl border border-white/5 bg-zinc-950/50 overflow-hidden shadow-2xl">
                <Table>
                    <TableHeader className="bg-black">
                        <TableRow className="border-white/5 hover:bg-transparent">
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 pl-6 py-5">Rule Name</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Target</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Value</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5 text-right pr-6">Duration</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell colSpan={4} className="text-center py-20 text-zinc-700 text-[10px] uppercase font-black">
                                <div className="flex flex-col items-center gap-2">
                                    <Percent className="h-8 w-8 text-zinc-800" />
                                    <span>No active discount rules</span>
                                </div>
                            </TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
