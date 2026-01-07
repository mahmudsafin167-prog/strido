import { OrdersTable } from "@/components/dashboard/OrdersTable";

export default function OrdersPage() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-black text-white tracking-widest uppercase italic border-l-4 border-gold pl-4">The Ledger <span className="text-gold text-lg not-italic ml-2 opacity-50">Orders</span></h1>
                <p className="text-zinc-500 mt-1 font-medium">Manage transactions, verify payments, and extract invoices.</p>
            </div>

            <OrdersTable />
        </div>
    );
}

