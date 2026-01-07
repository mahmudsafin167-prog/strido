import { OrdersTable } from "@/components/dashboard/OrdersTable";

export default function OnlineOrdersPage() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-black text-white tracking-widest uppercase italic border-l-4 border-blue-500 pl-4">Digital <span className="text-blue-500 text-lg not-italic ml-2 opacity-50">Orders</span></h1>
                <p className="text-zinc-500 mt-1 font-medium">Manage e-commerce and website transactions.</p>
            </div>

            <OrdersTable filterType="online" />
        </div>
    );
}
