import { OrdersTable } from "@/components/dashboard/OrdersTable";

export default function ReturnsPage() {
    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-black text-white tracking-widest uppercase italic border-l-4 border-red-500 pl-4">Returns <span className="text-red-500 text-lg not-italic ml-2 opacity-50">& Refunds</span></h1>
                <p className="text-zinc-500 mt-1 font-medium">Process product returns and manage refunds.</p>
            </div>

            <OrdersTable filterType="returned" />
        </div>
    );
}
