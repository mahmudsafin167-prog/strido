"use client";

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SalesGraphProps {
    data: any[];
}

export function SalesGraph({ data }: SalesGraphProps) {
    return (
        <Card className="bg-zinc-950 border-white/5 shadow-2xl overflow-hidden mb-8">
            <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 bg-black/40 py-4">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                        <TrendingUp className="h-5 w-5" />
                    </div>
                    <div>
                        <CardTitle className="text-sm font-black uppercase tracking-widest text-white">Sales Analytic</CardTitle>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">Performance Trajectory</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-cyan-950/30 text-cyan-400 border-cyan-500/20 text-[9px] font-black uppercase tracking-widest px-3 py-1">
                        <Activity className="h-3 w-3 mr-1 inline" /> Growing
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="p-0 h-[300px] w-full bg-gradient-to-b from-transparent to-cyan-950/5 relative">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 20, right: 30, left: 10, bottom: 0 }}>
                        <defs>
                            <linearGradient id="lineColor" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#06b6d4" />
                                <stop offset="100%" stopColor="#3b82f6" />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis
                            dataKey="date"
                            stroke="#52525b"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            fontWeight="bold"
                            dy={10}
                        />
                        <YAxis
                            stroke="#52525b"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                            fontWeight="bold"
                            tickFormatter={(value) => `$${value}`}
                            dx={-10}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#09090b',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px',
                                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                            }}
                            itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                            labelStyle={{ color: '#71717a', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px', fontWeight: 'bold' }}
                            cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }}
                        />
                        <Line
                            type="monotone"
                            dataKey="total"
                            stroke="url(#lineColor)"
                            strokeWidth={4}
                            dot={{ fill: '#09090b', stroke: '#06b6d4', strokeWidth: 3, r: 6 }}
                            activeDot={{ r: 8, fill: '#fff' }}
                            isAnimationActive={true}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
