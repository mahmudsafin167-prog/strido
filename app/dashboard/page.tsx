"use client";

import { useEffect, useState } from "react";
import {
    DollarSign,
    ShoppingCart,
    AlertTriangle,
    TrendingUp,
    Clock,
    Wallet,
    PiggyBank,
    Package
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { OrderDetailsModal } from "@/components/dashboard/OrderDetailsModal";
import { SalesGraph } from "@/components/dashboard/SalesGraph";

type StatCardProps = {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
};

function StatCard({ title, value, icon, color }: StatCardProps) {
    return (
        <Card className="bg-zinc-950 border-white/5 overflow-hidden relative group hover:border-blue-500/20 transition-all duration-500 shadow-2xl">
            <div className={`absolute top-0 left-0 w-1 h-full ${color} shadow-lg shadow-blue-500/5`} />
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-500">{title}</CardTitle>
                <div className={`${color.replace('bg-', 'text-')} opacity-80 group-hover:scale-110 transition-transform`}>
                    {icon}
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-black text-white font-mono tracking-tighter">{value}</div>
            </CardContent>
        </Card>
    );
}

export default function DashboardPage() {
    const [salesToday, setSalesToday] = useState(0);
    const [transactionsToday, setTransactionsToday] = useState(0);
    const [totalProfit, setTotalProfit] = useState(0);
    const [estimatedTax, setEstimatedTax] = useState(0);
    const [recentSales, setRecentSales] = useState<any[]>([]);
    const [lowStockItems, setLowStockItems] = useState<any[]>([]);
    const [totalDebt, setTotalDebt] = useState(0);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [graphData, setGraphData] = useState<any[]>([]);
    const [topProducts, setTopProducts] = useState<any[]>([]);

    async function fetchDashboardData() {
        setLoading(true);
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            // 1. Fetch Sales Today with Items & Cost
            const { data: salesData, error: salesError } = await supabase
                .from('sales')
                .select(`
                    id,
                    total_amount,
                    created_at,
                    status,
                    customer_name,
                    sale_items (
                        quantity,
                        price,
                        sizes (
                            cost_price
                        )
                    )
                `)
                .gte('created_at', today.toISOString());

            if (salesError) console.error("Sales fetch error:", salesError);

            let totalSales = 0;
            let totalCOGS = 0;

            salesData?.forEach((sale: any) => {
                totalSales += sale.total_amount;
                // Calculate COGS
                sale.sale_items?.forEach((item: any) => {
                    const cost = item.sizes?.cost_price || 0;
                    totalCOGS += cost * (item.quantity || 1);
                });
            });

            const profit = totalSales - totalCOGS;
            const estimatedTaxVal = profit * 0.15;

            setSalesToday(totalSales);
            setTransactionsToday(salesData?.length || 0);
            setTotalProfit(profit);
            setEstimatedTax(estimatedTaxVal);

            // 2. Fetch Graph Data (Last 30 Days)
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const { data: historyData } = await supabase
                .from('sales')
                .select('created_at, total_amount')
                .gte('created_at', thirtyDaysAgo.toISOString())
                .order('created_at', { ascending: true });

            const grouped = (historyData || []).reduce((acc: any, curr: any) => {
                const date = new Date(curr.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                if (!acc[date]) acc[date] = 0;
                acc[date] += curr.total_amount;
                return acc;
            }, {});

            const graphArray = Object.keys(grouped).map(date => ({ date, total: grouped[date] }));
            setGraphData(graphArray);

            // 3. Fetch Top Selling with Images
            const { data: topData } = await supabase
                .from('sale_items')
                .select(`
                    quantity,
                    sizes (
                        colors (
                            image_url,
                            color_name,
                            models (
                                name,
                                brand,
                                sale_price
                            )
                        )
                    )
                `);

            const aggregatedTop = (topData || []).reduce((acc: any, item: any) => {
                const model = item.sizes?.colors?.models;
                const color = item.sizes?.colors;
                if (!model) return acc;

                const id = `${model.brand}-${model.name}-${color.color_name}`;
                if (!acc[id]) {
                    acc[id] = {
                        name: `${model.brand} ${model.name}`,
                        brand: model.brand,
                        image: color.image_url,
                        price: model.sale_price,
                        sold: 0
                    };
                }
                acc[id].sold += item.quantity || 0;
                return acc;
            }, {});

            setTopProducts(Object.values(aggregatedTop).sort((a: any, b: any) => b.sold - a.sold).slice(0, 10)); // Top 10

            // 4. Fetch Debt & Supply info
            const { data: transData, error: transError } = await supabase
                .from('supplier_transactions')
                .select('due_amount');

            if (transError) console.error("Supplier trans fetch error:", transError);
            const dueTotal = transData?.reduce((acc, t) => acc + (t.due_amount || 0), 0) || 0;
            setTotalDebt(dueTotal);

            // 5. Fetch Recent Transactions (Limit 5)
            const { data: recentData, error: recentError } = await supabase
                .from('sales')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(5);

            if (recentError) console.error("Recent sales fetch error:", recentError);
            setRecentSales(recentData || []);

            // 6. Fetch Low Stock Alert (< 3)
            const { data: stockData, error: stockError } = await supabase
                .from('sizes')
                .select(`
                    id,
                    size_value,
                    stock_quantity,
                    colors (
                        color_name,
                        models (
                            name,
                            brand
                        )
                    )
                `)
                .lt('stock_quantity', 3)
                .order('stock_quantity', { ascending: true });

            if (stockError) console.error("Stock alert fetch error:", stockError);
            setLowStockItems(stockData || []);

        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleRowClick = (sale: any) => {
        setSelectedOrder(sale);
        setIsModalOpen(true);
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(val);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-3xl font-black text-white tracking-widest uppercase italic">Dashboard <span className="text-blue-500 text-lg not-italic ml-2 opacity-50">Overview</span></h1>
                <p className="text-zinc-500 mt-1 font-medium">Real-time performance and inventory metrics.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Gross Sales"
                    value={formatCurrency(salesToday)}
                    icon={<DollarSign className="h-5 w-5" />}
                    color="bg-blue-600"
                />
                <StatCard
                    title="Total Profit"
                    value={formatCurrency(totalProfit)}
                    icon={<Wallet className="h-5 w-5" />}
                    color="bg-emerald-500"
                />
                <StatCard
                    title="Est. Tax/Exp"
                    value={formatCurrency(estimatedTax)}
                    icon={<PiggyBank className="h-5 w-5" />}
                    color="bg-purple-500"
                />
                <StatCard
                    title="Orders Today"
                    value={transactionsToday}
                    icon={<ShoppingCart className="h-5 w-5" />}
                    color="bg-cyan-500"
                />
            </div>

            {/* Sales Analytic Graph */}
            <SalesGraph data={graphData} />

            {/* Top Selling Scroll */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-black text-white uppercase italic tracking-widest border-l-4 border-amber-500 pl-4">Hit <span className="text-amber-500 text-sm not-italic ml-1 opacity-70">Products</span></h2>
                    <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white">View All</Button>
                </div>
                <ScrollArea className="w-full whitespace-nowrap pb-4">
                    <div className="flex w-max space-x-4">
                        {topProducts.map((product, i) => (
                            <div key={i} className="w-[180px] h-[240px] bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden group hover:border-amber-500/30 transition-all duration-500 relative shrink-0">
                                <div className="h-[140px] w-full bg-black relative">
                                    {product.image ? (
                                        <img src={product.image} className="h-full w-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center text-zinc-800"><Package className="h-8 w-8" /></div>
                                    )}
                                    <Badge className="absolute top-2 right-2 bg-amber-500 text-black font-black text-[9px] px-1.5 py-0 min-w-[20px] text-center">#{i + 1}</Badge>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-black text-xs uppercase text-white truncate tracking-tighter group-hover:text-amber-500 transition-colors">{product.name}</h3>
                                    <div className="flex items-center justify-between mt-2">
                                        <span className="text-[10px] font-mono font-bold text-zinc-500">{product.sold} SOLD</span>
                                        <span className="text-sm font-black text-white font-mono">${product.price}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {topProducts.length === 0 && !loading && (
                            <div className="flex items-center justify-center w-full h-[200px] text-zinc-600 text-xs font-bold uppercase tracking-widest border border-dashed border-white/10 rounded-2xl">
                                No sales data found
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Transactions */}
                <Card className="bg-zinc-950 border-white/5 shadow-2xl overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between bg-white/5 py-4">
                        <CardTitle className="flex items-center gap-2 text-xs font-black uppercase tracking-widest">
                            <Clock className="h-4 w-4 text-blue-500" />
                            Recent Transactions
                        </CardTitle>
                        <Badge variant="outline" className="text-[8px] font-black border-blue-500/20 text-blue-400 uppercase tracking-widest px-2 py-0">LIVE FEED</Badge>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-hidden">
                            <Table>
                                <TableHeader className="bg-black">
                                    <TableRow className="border-white/5 hover:bg-transparent px-4">
                                        <TableHead className="pl-6 text-[10px] uppercase font-black text-zinc-600">ID</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black text-zinc-600">Time</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black text-zinc-600">Customer</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black text-zinc-600 text-center">Protocol</TableHead>
                                        <TableHead className="text-right pr-6 text-[10px] uppercase font-black text-zinc-600">Amount</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentSales.map((sale) => (
                                        <TableRow
                                            key={sale.id}
                                            className="border-white/5 hover:bg-gold/5 cursor-pointer transition-colors group"
                                            onClick={() => handleRowClick(sale)}
                                        >
                                            <TableCell className="pl-6 font-mono text-[10px] text-zinc-600">#{sale.id}</TableCell>
                                            <TableCell className="text-zinc-400 font-bold text-xs">
                                                {new Date(sale.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </TableCell>
                                            <TableCell className="text-[10px] uppercase font-black text-white tracking-widest">
                                                {sale.customer_name || "GUEST"}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                {sale.status === 'Pending' ? (
                                                    <Badge className="bg-orange-500/10 text-orange-500 border-none text-[8px] font-black px-2 py-0 animate-pulse">PENDING</Badge>
                                                ) : sale.status === 'Confirmed' || sale.status === 'Paid' ? (
                                                    <Badge className="bg-blue-500/10 text-blue-400 border-none text-[8px] font-black px-2 py-0">PAID</Badge>
                                                ) : sale.status === 'online_order' ? (
                                                    <Badge className="bg-indigo-500/10 text-indigo-400 border-none text-[8px] font-black px-2 py-0">ONLINE</Badge>
                                                ) : (
                                                    <Badge className="bg-zinc-800 text-zinc-500 border-none text-[8px] font-black px-2 py-0">TERMINAL</Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right pr-6 font-black text-blue-400">
                                                {formatCurrency(sale.total_amount)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {recentSales.length === 0 && !loading && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-10 text-zinc-700 text-[10px] uppercase font-black">Ledger is empty</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {/* Low Stock Alerts */}
                <Card className="bg-zinc-950 border-white/5 shadow-2xl overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between bg-white/5 py-4">
                        <CardTitle className="flex items-center gap-2 text-xs font-black uppercase tracking-widest">
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                            Inventory Scarcity
                        </CardTitle>
                        <Badge variant="destructive" className="bg-red-500/20 text-red-500 border-none text-[8px] font-black px-2 py-0">URGENT</Badge>
                    </CardHeader>
                    <CardContent className="p-4">
                        <ScrollArea className="h-[250px] pr-4">
                            <div className="space-y-3">
                                {lowStockItems.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-red-500/20 transition-all group">
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-black uppercase text-white tracking-widest truncate max-w-[180px]">
                                                {item.colors?.models?.brand} {item.colors?.models?.name}
                                            </span>
                                            <span className="text-[9px] text-zinc-500 font-bold uppercase">
                                                {item.colors?.color_name} • Size {item.size_value}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`text-xs font-black font-mono ${item.stock_quantity === 0 ? 'text-red-500' : 'text-orange-500'}`}>
                                                {String(item.stock_quantity).padStart(2, '0')} LEFT
                                            </span>
                                            <div className={`h-8 w-1 rounded-full ${item.stock_quantity === 0 ? 'bg-red-500' : 'bg-orange-500'} opacity-50`} />
                                        </div>
                                    </div>
                                ))}
                                {lowStockItems.length === 0 && !loading && (
                                    <div className="text-center py-10 text-zinc-700 text-[10px] uppercase font-black">Stock levels nominal</div>
                                )}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>

            <OrderDetailsModal
                order={selectedOrder}
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                onStatusUpdate={fetchDashboardData}
            />
        </div>
    );
}
