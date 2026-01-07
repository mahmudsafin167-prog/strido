import { OrdersTable } from "@/components/dashboard/OrdersTable";

export default function POSOrdersPage() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-black text-white tracking-widest uppercase italic border-l-4 border-cyan-500 pl-4">Terminal <span className="text-cyan-500 text-lg not-italic ml-2 opacity-50">Sales</span></h1>
                <p className="text-zinc-500 mt-1 font-medium">In-store transactions and Point of Sale records.</p>
            </div>

            <OrdersTable filterType="pos" />
        </div>
    );
}
