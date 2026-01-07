"use client";

import { CustomersTable } from "@/components/dashboard/CustomersTable";

export default function CustomersPage() {
    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-black uppercase tracking-tight text-white">
                    Customers
                </h1>
                <p className="text-zinc-500 font-medium">
                    Analyze your loyal client base and their purchasing patterns.
                </p>
            </div>

            <CustomersTable />
        </div>
    );
}
