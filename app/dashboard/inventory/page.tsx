import { InventoryTable } from "@/components/dashboard/InventoryTable";

import { Suspense } from "react";

export default function InventoryPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Inventory</h1>
                <p className="text-muted-foreground">Manage your shoe collection and stock levels.</p>
            </div>

            <Suspense fallback={<div className="text-white">Loading inventory...</div>}>
                <InventoryTable />
            </Suspense>
        </div>
    );
}
