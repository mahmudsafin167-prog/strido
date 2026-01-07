"use client";

import { SuppliersTable } from "@/components/dashboard/SuppliersTable";

export default function SuppliersPage() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-black text-white tracking-widest uppercase italic border-l-4 border-gold pl-4">Resource Node <span className="text-gold text-lg not-italic ml-2 opacity-50">Suppliers</span></h1>
                <p className="text-zinc-500 mt-1 font-medium">Track logistics, memos, and outstanding liabilities.</p>
            </div>

            <SuppliersTable />
        </div>
    );
}

