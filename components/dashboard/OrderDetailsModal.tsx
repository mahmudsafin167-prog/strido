"use client";

import { useState } from "react";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Phone,
    MapPin,
    CreditCard,
    Printer,
    CheckCircle2,
    Clock,
    User,
    Hash,
    RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ExchangeModal } from "./ExchangeModal";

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

type OrderDetailsModalProps = {
    order: Order | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onStatusUpdate: () => void;
};

export function OrderDetailsModal({
    order,
    open,
    onOpenChange,
    onStatusUpdate
}: OrderDetailsModalProps) {
    const [showExchangeModal, setShowExchangeModal] = useState(false);

    if (!order) return null;

    const updateStatus = async (newStatus: string) => {
        try {
            const { error } = await supabase
                .from('sales')
                .update({ status: newStatus })
                .eq('id', order.id);

            if (error) throw error;
            onStatusUpdate();
            onOpenChange(false);
        } catch (error) {
            alert("Failed to update status");
        }
    };

    const handlePrint = async () => {
        // Fetch Shop Settings
        const { data: settings } = await supabase.from('settings').select('*').single();
        const shopName = settings?.shop_name || "STRIDO";
        const shopAddress = settings?.address || "AMIN BHABAN, Charagali, Tongi, Gazipur";
        const shopPhone = settings?.phone || "01813563355";
        const shopLogo = settings?.logo_url;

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
                    <title>Invoice #${order.id} - ${shopName}</title>
                    <style>
                        @media print {
                            body { margin: 0; padding: 20px; }
                        }
                        body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #1a1a1a; line-height: 1.5; }
                        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 30px; }
                        .brand-box { display: flex; align-items: center; gap: 10px; }
                        .brand-logo { width: 40px; height: 40px; background: #000; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 900; border-radius: 8px; font-size: 24px; }
                        .brand-name { font-size: 32px; font-weight: 900; letter-spacing: -1px; text-transform: uppercase; }
                        .brand-logo-img { width: 50px; height: 50px; object-fit: contain; }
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
                            ${shopLogo ? `<img src="${shopLogo}" class="brand-logo-img" />` : `<div class="brand-logo">${shopName.charAt(0)}</div>`}
                            <div class="brand-name">${shopName}</div>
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
                        <div style="margin-bottom: 2px;">${shopAddress}</div>
                        <div style="margin-bottom: 4px;">Phone: ${shopPhone}</div>
                        <div>If you have any questions, please contact us.</div>
                        <div style="margin-top: 10px; font-size: 10px; font-style: italic;">This is a computer-generated invoice and doesn't require a physical signature.</div>
                    </div>

                    <script>
                        window.onload = function() { 
                            setTimeout(() => {
                                window.print(); 
                                if (window.matchMedia) {
                                    var mediaQueryList = window.matchMedia('print');
                                    mediaQueryList.addListener(function(mql) {
                                        if (!mql.matches) {
                                            // Close after print dialog is closed
                                            // window.close(); 
                                        }
                                    });
                                }
                            }, 500);
                        }
                    </script>
                </body>
            </html>
        `;

        printWindow.document.write(content);
        printWindow.document.close();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-zinc-950 border-white/10 text-white max-w-md">
                <DialogHeader>
                    <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline" className="bg-black border-gold/20 text-gold font-mono text-[9px] uppercase tracking-widest px-2 py-0.5">
                            <Hash className="h-3 w-3 mr-1" /> PROTOCOL-{order.id}
                        </Badge>
                        <Badge className={`${order.status === 'Pending' ? 'bg-gold/10 text-gold border border-gold/20' :
                            order.status === 'Confirmed' || order.status === 'Paid' ? 'bg-zinc-800 text-white border border-white/5' :
                                'bg-zinc-950 text-zinc-500 border border-white/5'
                            } text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full`}>
                            {order.status.toUpperCase()}
                        </Badge>
                    </div>
                    <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-white italic">
                        Vault <span className="text-gold">Intelligence</span>
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4 px-1">
                    {/* Customer Info */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-4 p-4 rounded-2xl bg-black border border-white/5 hover:border-gold/20 transition-all duration-300">
                            <div className="h-10 w-10 rounded-xl bg-gold/10 flex items-center justify-center text-gold">
                                <User className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Client Identity</p>
                                <p className="text-sm font-black uppercase text-white">{order.customer_name || "Anonymous Guest"}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 p-4 rounded-2xl bg-black border border-white/5 hover:border-gold/20 transition-all duration-300">
                            <div className="h-10 w-10 rounded-xl bg-gold/10 flex items-center justify-center text-gold">
                                <Phone className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Temporal Comm</p>
                                <p className="text-sm font-mono font-black text-white">{order.customer_phone || "UNLINKED"}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 p-4 rounded-2xl bg-black border border-white/5 hover:border-gold/20 transition-all duration-300">
                            <div className="h-10 w-10 rounded-xl bg-gold/10 flex items-center justify-center text-gold shrink-0">
                                <MapPin className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Dispatch Vector</p>
                                <p className="text-xs text-zinc-400 font-bold leading-relaxed">{order.customer_address || "COLLECTION POINT ONLY"}</p>
                            </div>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="p-5 rounded-2xl bg-black border border-gold/10 shadow-[0_0_30px_rgba(212,175,55,0.05)] relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 blur-3xl -z-10 rounded-full" />
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <CreditCard className="h-4 w-4 text-gold" />
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Asset Transfer</span>
                            </div>
                            <span className="text-2xl font-black font-mono text-gold tracking-tighter">${order.total_amount.toFixed(2)}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-6 pb-2">
                            <div>
                                <p className="text-zinc-600 text-[9px] font-black uppercase tracking-widest mb-1">Mechanism</p>
                                <p className="font-black text-[11px] uppercase text-white tracking-widest">{order.payment_method || 'N/A'}</p>
                            </div>
                            {order.transaction_id && (
                                <div>
                                    <p className="text-zinc-600 text-[9px] font-black uppercase tracking-widest mb-1">Log Hash</p>
                                    <p className="font-mono text-[10px] text-gold/80 font-bold truncate">{order.transaction_id.toUpperCase()}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <DialogFooter className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-white/5">
                    <Button
                        variant="outline"
                        className="flex-1 bg-black border-white/5 hover:bg-white/5 hover:text-white text-zinc-500 font-black uppercase tracking-widest text-[10px] h-12 rounded-xl transition-all"
                        onClick={handlePrint}
                    >
                        <Printer className="h-4 w-4 mr-2" /> Dispatch Memo
                    </Button>
                    <Button
                        variant="ghost"
                        className="flex-1 bg-black border border-white/5 hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/20 text-blue-500 font-black uppercase tracking-widest text-[10px] h-12 rounded-xl transition-all"
                        onClick={() => setShowExchangeModal(true)}
                    >
                        <RefreshCw className="h-4 w-4 mr-2" /> Exchange
                    </Button>
                    {order.status === 'Pending' && (
                        <Button
                            className="flex-1 bg-gold hover:bg-[#B08D26] text-black font-black uppercase tracking-widest text-[10px] h-12 rounded-xl shadow-lg transition-transform active:scale-95"
                            onClick={() => updateStatus('Confirmed')}
                        >
                            <CheckCircle2 className="h-4 w-4 mr-2" /> Authorize Release
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>

            <ExchangeModal
                open={showExchangeModal}
                onOpenChange={setShowExchangeModal}
                originalOrder={order}
                onSuccess={onStatusUpdate}
            />
        </Dialog>
    );
}
