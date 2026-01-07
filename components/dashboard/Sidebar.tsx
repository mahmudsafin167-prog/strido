'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Settings,
    LogOut,
    Truck,
    ChevronDown,
    Tag,
    BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/AuthProvider";
import { useState } from "react";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", roles: ['admin'] },
    {
        icon: BarChart3,
        label: "Analytics",
        href: "/dashboard/reports",
        roles: ['admin'],
        subItems: [
            { label: "Daily Sales", href: "/dashboard/reports/daily" },
            { label: "Top Selling", href: "/dashboard/reports/top-selling" }
        ]
    },
    {
        icon: Package,
        label: "Inventory",
        href: "/dashboard/inventory",
        roles: ['admin'],
        subItems: [
            { label: "Stock Levels", href: "/dashboard/inventory" },
            { label: "Damages", href: "/dashboard/inventory?view=damaged" }
        ]
    },
    {
        icon: ShoppingCart,
        label: "Orders",
        href: "/dashboard/orders",
        roles: ['admin'],
        subItems: [
            { label: "All Orders", href: "/dashboard/orders" },
            { label: "Online Orders", href: "/dashboard/orders/online" },
            { label: "POS Orders", href: "/dashboard/orders/pos" },
            { label: "Returns", href: "/dashboard/orders/returns" }
        ]
    },
    {
        icon: Tag,
        label: "Promotions",
        href: "/dashboard/promotions",
        roles: ['admin'],
        subItems: [
            { label: "Coupons", href: "/dashboard/promotions/coupons" },
            // Keeping Discounts as it was recently requested, but strictly it could be hidden if user insists "Only Coupons"
            { label: "Discounts", href: "/dashboard/promotions/discounts" }
        ]
    },
    { icon: Truck, label: "Suppliers", href: "/dashboard/suppliers", roles: ['admin'] },
    { icon: Users, label: "Customers", href: "/dashboard/customers", roles: ['admin'] },
    { icon: ShoppingCart, label: "POS Terminal", href: "/dashboard/pos", roles: ['admin', 'salesman'] },
    // { icon: Settings, label: "Settings", href: "/dashboard/settings", roles: ['admin'] }, // Keeping accessible but maybe last
];

export function Sidebar() {
    const { role, signOut } = useAuth();
    const pathname = usePathname();
    const [expanded, setExpanded] = useState<string | null>(null);

    // If role is not loaded yet, or if user is Salesman, filter strictly
    const filteredItems = navItems.filter(item =>
        role === 'admin' ? true : item.roles.includes(role || '')
    );

    const toggleExpand = (label: string) => {
        setExpanded(prev => prev === label ? null : label);
    };

    return (
        <div className="h-screen w-64 bg-zinc-950 border-r border-white/5 flex flex-col fixed left-0 top-0 overflow-y-auto custom-scrollbar">
            <div className="p-6 border-b border-white/5">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <span className="text-white font-black text-xl">S</span>
                    </div>
                    <span className="text-xl font-black uppercase tracking-tighter text-white group-hover:text-blue-400 transition-colors">
                        Strido
                    </span>
                </Link>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {filteredItems.map((item) => {
                    const isActive = pathname === item.href || (item.subItems && item.subItems.some(sub => pathname === sub.href));
                    const isExpanded = expanded === item.label || isActive; // Auto-expand if active child

                    if (item.subItems) {
                        return (
                            <div key={item.label} className="space-y-1">
                                <button
                                    onClick={() => toggleExpand(item.label)}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 group ${isActive
                                        ? "bg-blue-600/10 text-blue-400 border border-blue-500/20"
                                        : "text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent"
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <item.icon className={`h-5 w-5 ${isActive ? "text-blue-400" : "group-hover:text-blue-400"} transition-colors`} />
                                        <span className={`font-bold uppercase tracking-widest text-[10px] ${isActive ? "text-blue-400" : ""}`}>
                                            {item.label}
                                        </span>
                                    </div>
                                    <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
                                </button>

                                <div className={`overflow-hidden transition-all duration-300 ${isExpanded ? "max-h-48 opacity-100" : "max-h-0 opacity-0"}`}>
                                    <div className="pl-12 space-y-1 py-1">
                                        {item.subItems.map((sub) => {
                                            const isSubActive = pathname === sub.href;
                                            return (
                                                <Link
                                                    key={sub.href}
                                                    href={sub.href}
                                                    className={`block py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${isSubActive
                                                        ? "text-blue-400"
                                                        : "text-zinc-600 hover:text-zinc-300"
                                                        }`}
                                                >
                                                    {sub.label}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        );
                    }

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${isActive
                                ? "bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-lg shadow-blue-500/5"
                                : "text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent"
                                }`}
                        >
                            <item.icon className={`h-5 w-5 ${isActive ? "text-blue-400" : "group-hover:text-blue-400"} transition-colors`} />
                            <span className={`font-bold uppercase tracking-widest text-[10px] ${isActive ? "text-blue-400" : ""}`}>
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-white/5">
                <Button
                    variant="ghost"
                    className="w-full justify-start text-zinc-500 hover:text-red-400 hover:bg-red-400/5 uppercase font-black tracking-widest text-[10px] rounded-xl"
                    onClick={() => signOut()}
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                </Button>
            </div>
        </div>
    );
}

