"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Printer,
    CheckCircle2,
    ExternalLink,
    Search,
    Filter,
    MoreHorizontal,
    Phone,
    MapPin,
    CreditCard
} from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

type Order = {
    id: number;
    created_at: string;
    total_amount: number;
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    payment_method: string;
    transaction_id: string | null;
    status: string;
};

export function OrdersTable({ filterType }: { filterType?: 'online' | 'pos' | 'returned' }) {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            let query = supabase
                .from('sales')
                .select('*')
                .order('created_at', { ascending: false });

            if (filterType === 'online') {
                query = query.eq('status', 'online_order');
            } else if (filterType === 'pos') {
                query = query.neq('status', 'online_order').neq('status', 'Returned');
            } else if (filterType === 'returned') {
                query = query.eq('status', 'Returned');
            }

            const { data, error } = await query;

            if (error) throw error;
            setOrders(data || []);
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setLoading(false);
        }
    }, [filterType]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const updateStatus = async (id: number, newStatus: string) => {
        try {
            const { error } = await supabase
                .from('sales')
                .update({ status: newStatus })
                .eq('id', id);

            if (error) throw error;
            fetchOrders();
        } catch (error) {
            alert("Failed to update status");
        }
    };

    const handlePrint = async (order: Order) => {
        const { data: items, error: itemsError } = await supabase
            .from('sale_items')
            .select(`
                quantity,
                price,
                sizes (
                    size_value,
                    colors (
                        color_name,
                        models (
                            name,
                            brand
                        )
                    )
                )
            `)
            .eq('sale_id', order.id);

        if (itemsError) {
            alert("Error fetching order items for invoice");
            return;
        }

        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const dateStr = new Date(order.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const itemsHtml = items?.map((item: any) => `
            <tr>
                <td>
                    <div style="font-weight: bold;">${item.sizes.colors.models.brand} ${item.sizes.colors.models.name}</div>
                    <div style="font-size: 11px; color: #666;">Color: ${item.sizes.colors.color_name}</div>
                </td>
                <td>${item.sizes.size_value}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td style="text-align: right; font-weight: bold;">$${(item.quantity * item.price).toFixed(2)}</td>
            </tr>
        `).join('') || '';

        const content = `
            <html>
                <head>
                    <title>Invoice #${order.id} - Strido</title>
                    <style>
                        @media print {
                            body { margin: 0; padding: 20px; }
                        }
                        body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #1a1a1a; line-height: 1.5; }
                        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 30px; }
                        .brand-box { display: flex; align-items: center; gap: 10px; }
                        .brand-logo { width: 40px; height: 40px; background: #000; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 900; border-radius: 8px; font-size: 24px; }
                        .brand-name { font-size: 32px; font-weight: 900; letter-spacing: -1px; text-transform: uppercase; }
                        .invoice-meta { text-align: right; }
                        .invoice-id { font-size: 14px; color: #666; font-mono; }
                        .date { font-size: 14px; font-weight: bold; }
                        
                        .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
                        .section-title { font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; color: #888; margin-bottom: 8px; border-bottom: 1px solid #eee; padding-bottom: 4px; }
                        .customer-info { font-size: 14px; }
                        .customer-name { font-size: 18px; font-weight: 800; margin-bottom: 4px; }
                        
                        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                        .items-table th { text-align: left; padding: 12px 8px; font-size: 11px; text-transform: uppercase; color: #888; border-bottom: 2px solid #eee; }
                        .items-table td { padding: 16px 8px; font-size: 14px; border-bottom: 1px solid #f5f5f5; }
                        
                        .footer-grid { display: flex; justify-content: flex-end; }
                        .totals-box { width: 250px; }
                        .total-row { display: flex; justify-content: space-between; padding: 8px 0; }
                        .grand-total { border-top: 2px solid #000; margin-top: 8px; padding-top: 12px; font-size: 20px; font-weight: 900; }
                        
                        .footer { margin-top: 60px; text-align: center; border-top: 1px solid #eee; padding-top: 20px; color: #888; font-size: 12px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="brand-box">
                            <div class="brand-logo">S</div>
                            <div class="brand-name">Strido</div>
                        </div>
                        <div class="invoice-meta">
                            <div class="date">DATE: ${dateStr}</div>
                            <div class="invoice-id">INVOICE NO: #${order.id}</div>
                        </div>
                    </div>

                    <div class="grid">
                        <div>
                            <div class="section-title">Bill To</div>
                            <div class="customer-info">
                                <div class="customer-name">${order.customer_name}</div>
                                <div><span style="color:#888">Phone:</span> ${order.customer_phone}</div>
                                <div style="margin-top:8px; line-height: 1.4;">
                                    <span style="color:#888">Address:</span><br/>
                                    ${order.customer_address}
                                </div>
                            </div>
                        </div>
                        <div>
                            <div class="section-title">Payment Info</div>
                            <div class="customer-info" style="font-mono">
                                <div>Method: <strong>${order.payment_method}</strong></div>
                                ${order.transaction_id ? `<div style="margin-top:4px;">TxID: <span style="font-family:monospace; color:#c026d3">${order.transaction_id}</span></div>` : ''}
                                <div style="margin-top:4px;">Status: <span style="background:#000; color:#fff; padding:2px 6px; border-radius:4px; font-size:10px; font-weight:bold;">${order.status.toUpperCase()}</span></div>
                            </div>
                        </div>
                    </div>

                    <table class="items-table">
                        <thead>
                            <tr>
                                <th>Product / Model</th>
                                <th>Size</th>
                                <th>Qty</th>
                                <th>Price</th>
                                <th style="text-align: right;">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsHtml}
                        </tbody>
                    </table>

                    <div class="footer-grid">
                        <div class="totals-box">
                            <div class="total-row">
                                <span>Subtotal</span>
                                <span>$${order.total_amount.toFixed(2)}</span>
                            </div>
                            <div class="total-row">
                                <span>Shipping</span>
                                <span>$0.00</span>
                            </div>
                            <div class="total-row grand-total">
                                <span>TOTAL</span>
                                <span>$${order.total_amount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div class="footer">
                        <div style="font-weight: bold; color: #1a1a1a; margin-bottom: 4px;">Thank you for your business!</div>
                        <div>If you have any questions, please contact support@strido.com</div>
                        <div style="margin-top: 10px; font-size: 10px; font-style: italic;">This is a computer-generated invoice and doesn't require a physical signature.</div>
                    </div>

                    <script>
                        window.onload = function() { 
                            setTimeout(() => {
                                window.print(); 
                            }, 500);
                        }
                    </script>
                </body>
            </html>
        `;

        printWindow.document.write(content);
        printWindow.document.close();
    };

    const filteredOrders = orders.filter(o =>
        o.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.customer_phone?.includes(searchTerm) ||
        o.id.toString().includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-sm group">
                    <Search className="absolute left-3 top-1/2 -translated-y-1/2 h-4 w-4 text-zinc-600 group-hover:text-blue-500 transition-colors" />
                    <Input
                        placeholder="Search orders..."
                        className="pl-10 bg-zinc-950 border-white/5 text-white placeholder:text-zinc-700 focus:border-blue-500/50 transition-all rounded-xl h-11"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Button variant="ghost" className="text-zinc-500 hover:text-blue-500 hover:bg-blue-500/5 uppercase text-[10px] font-black tracking-widest px-6" onClick={fetchOrders}>
                    Refresh Feed
                </Button>
            </div>

            <div className="rounded-2xl border border-white/5 bg-zinc-950/50 overflow-hidden shadow-2xl">
                <Table>
                    <TableHeader className="bg-black">
                        <TableRow className="hover:bg-transparent border-white/5">
                            <TableHead className="w-[100px] text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 pl-6 py-5">Order ID</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Customer</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Address</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Total</TableHead>
                            <TableHead className="text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Status</TableHead>
                            <TableHead className="text-right pr-6 text-[10px] uppercase font-black tracking-[0.2em] text-zinc-600 py-5">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-48">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-700">Loading Orders...</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : filteredOrders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-48 text-zinc-700 text-[10px] uppercase font-black">
                                    No orders found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredOrders.map((order) => (
                                <TableRow key={order.id} className="border-white/5 hover:bg-blue-600/5 transition-all duration-300 group h-24">
                                    <TableCell className="font-mono text-zinc-600 pl-6 text-xs">#{order.id}</TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-white uppercase tracking-tighter text-xs">{order.customer_name}</span>
                                            <span className="text-[10px] text-zinc-600 flex items-center gap-1 mt-1 font-black">
                                                <Phone className="h-3 w-3 text-blue-500/30" /> {order.customer_phone}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-start gap-2 max-w-[200px]">
                                            <MapPin className="h-4 w-4 text-zinc-700 shrink-0 mt-0.5" />
                                            <span className="text-[10px] text-zinc-500 leading-relaxed font-medium uppercase tracking-tight">
                                                {order.customer_address}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <Badge variant="outline" className="w-fit border-blue-500/20 text-blue-400 bg-blue-500/5 text-[9px] font-black tracking-widest h-5 rounded-md mb-1">
                                                {(order.payment_method || 'N/A').toUpperCase()}
                                            </Badge>
                                            <span className="font-black text-white text-base tracking-tighter">${order.total_amount.toFixed(2)}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {order.status === 'Pending' ? (
                                            <Badge className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 text-[9px] font-black tracking-widest px-2 py-1 rounded-lg animate-pulse">PENDING</Badge>
                                        ) : order.status === 'Confirmed' || order.status === 'Paid' ? (
                                            <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[9px] font-black tracking-widest px-2 py-1 rounded-lg">CONFIRMED</Badge>
                                        ) : (
                                            <Badge className="bg-zinc-900 text-zinc-500 border border-white/5 text-[9px] font-black tracking-widest px-2 py-1 rounded-lg uppercase">{order.status}</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <div className="flex items-center justify-end gap-2">
                                            {order.status === 'Pending' && (
                                                <Button
                                                    size="sm"
                                                    className="bg-blue-600 hover:bg-blue-700 text-white font-black uppercase text-[10px] tracking-widest h-8 px-4 rounded-lg shadow-lg"
                                                    onClick={() => updateStatus(order.id, 'Confirmed')}
                                                >
                                                    Confirm
                                                </Button>
                                            )}
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="border-white/5 bg-zinc-950 h-8 px-3 rounded-lg text-zinc-500 hover:text-blue-400 hover:border-blue-500/30 transition-all"
                                                onClick={() => handlePrint(order)}
                                            >
                                                <Printer className="h-4 w-4" />
                                            </Button>

                                            <Select
                                                defaultValue={order.status}
                                                onValueChange={(value) => updateStatus(order.id, value)}
                                            >
                                                <SelectTrigger className="w-[120px] h-8 bg-zinc-950 border-white/5 text-[10px] font-black uppercase tracking-widest text-zinc-400 focus:ring-blue-500/30">
                                                    <SelectValue placeholder="STATUS" />
                                                </SelectTrigger>
                                                <SelectContent className="bg-zinc-950 border-white/5 text-zinc-400">
                                                    <SelectItem value="Pending" className="text-[10px] font-black uppercase tracking-widest">Pending</SelectItem>
                                                    <SelectItem value="Confirmed" className="text-[10px] font-black uppercase tracking-widest">Confirmed</SelectItem>
                                                    <SelectItem value="Shipped" className="text-[10px] font-black uppercase tracking-widest">Shipped</SelectItem>
                                                    <SelectItem value="Delivered" className="text-[10px] font-black uppercase tracking-widest">Delivered</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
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
