"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Store,
    Shield,
    Printer,
    Save,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Image as ImageIcon,
    MapPin,
    Phone
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function SettingsPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Shop Settings State
    const [shopName, setShopName] = useState("");
    const [shopAddress, setShopAddress] = useState("");
    const [shopPhone, setShopPhone] = useState("");
    const [shopLogoUrl, setShopLogoUrl] = useState("");
    const [barcodeAutoGen, setBarcodeAutoGen] = useState(true);

    // Auth State (for password change)
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const { data, error: sErr } = await supabase
                .from('settings')
                .select('*')
                .single();

            if (sErr) throw sErr;
            if (data) {
                setShopName(data.shop_name);
                setShopAddress(data.address || "");
                setShopPhone(data.phone || "");
                setShopLogoUrl(data.shop_logo_url || "");
                setBarcodeAutoGen(data.barcode_preferences?.auto_gen ?? true);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        setError(null);
        setSuccess(null);
        try {
            const { error: uErr } = await supabase
                .from('settings')
                .update({
                    shop_name: shopName,
                    address: shopAddress,
                    phone: shopPhone,
                    logo_url: shopLogoUrl,
                    barcode_preferences: { auto_gen: barcodeAutoGen }
                })
                .eq('id', (await supabase.from('settings').select('id').single()).data?.id);

            if (uErr) throw uErr;
            setSuccess("Shop profile updated successfully!");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = async () => {
        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        setSaving(true);
        setError(null);
        setSuccess(null);
        try {
            const { error: pErr } = await supabase.auth.updateUser({
                password: newPassword
            });

            if (pErr) throw pErr;
            setSuccess("Password updated successfully!");
            setNewPassword("");
            setConfirmPassword("");
            setTimeout(() => setSuccess(null), 3000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
                <div className="h-12 w-12 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700">Loading Configuration...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-4xl">
            <div className="flex flex-col gap-2">
                <h1 className="text-4xl font-black uppercase tracking-tighter text-white italic">
                    Store <span className="text-blue-500">Settings</span>
                </h1>
                <p className="text-zinc-600 font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-2">
                    <Shield className="h-3 w-3 text-blue-500" /> System Preferences & Security
                </p>
            </div>

            {error && (
                <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-500 animate-in fade-in slide-in-from-top-2 rounded-2xl">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle className="font-black uppercase tracking-widest text-[10px]">Protocol Failure</AlertTitle>
                    <AlertDescription className="text-xs font-bold">{error}</AlertDescription>
                </Alert>
            )}

            {success && (
                <Alert className="bg-blue-500/10 border-blue-500/20 text-blue-400 animate-in fade-in slide-in-from-top-2 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.05)]">
                    <CheckCircle2 className="h-4 w-4" />
                    <AlertTitle className="font-black uppercase tracking-widest text-[10px]">Update Successful</AlertTitle>
                    <AlertDescription className="text-xs font-bold">{success}</AlertDescription>
                </Alert>
            )}

            <div className="bg-black border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 blur-[100px] -z-10" />
                <Tabs defaultValue="profile" className="w-full">
                    <TabsList className="bg-zinc-950 border-b border-white/5 w-full justify-start rounded-none px-10 h-20 gap-12">
                        <TabsTrigger value="profile" className="data-[state=active]:bg-transparent data-[state=active]:text-blue-400 border-b-2 border-transparent data-[state=active]:border-blue-500 rounded-none px-0 font-black uppercase text-[10px] tracking-[0.3em] transition-all">
                            <Store className="h-4 w-4 mr-3" /> Profile
                        </TabsTrigger>
                        <TabsTrigger value="barcodes" className="data-[state=active]:bg-transparent data-[state=active]:text-blue-400 border-b-2 border-transparent data-[state=active]:border-blue-500 rounded-none px-0 font-black uppercase text-[10px] tracking-[0.3em] transition-all">
                            <Printer className="h-4 w-4 mr-3" /> Barcodes
                        </TabsTrigger>
                        <TabsTrigger value="security" className="data-[state=active]:bg-transparent data-[state=active]:text-blue-400 border-b-2 border-transparent data-[state=active]:border-blue-500 rounded-none px-0 font-black uppercase text-[10px] tracking-[0.3em] transition-all">
                            <Shield className="h-4 w-4 mr-3" /> Security
                        </TabsTrigger>
                    </TabsList>

                    <div className="p-12">
                        <TabsContent value="profile" className="space-y-10 mt-0 animate-in fade-in slide-in-from-left-4 duration-500">
                            <div className="grid grid-cols-2 gap-10">
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 ml-1">Shop Name</Label>
                                    <div className="relative group">
                                        <Store className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-700 group-hover:text-blue-500 transition-colors" />
                                        <Input
                                            value={shopName}
                                            onChange={(e) => setShopName(e.target.value)}
                                            className="h-16 pl-14 bg-zinc-950 border-white/5 focus:border-blue-500/30 rounded-2xl font-black uppercase tracking-widest text-white transition-all text-sm"
                                            placeholder="Strido Footwear"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 ml-1">Phone Number</Label>
                                    <div className="relative group">
                                        <Phone className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-700 group-hover:text-blue-500 transition-colors" />
                                        <Input
                                            value={shopPhone}
                                            onChange={(e) => setShopPhone(e.target.value)}
                                            className="h-16 pl-14 bg-zinc-950 border-white/5 focus:border-blue-500/30 rounded-2xl font-mono font-black text-white transition-all text-sm"
                                            placeholder="018XXXXXXXX"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-10">
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 ml-1">Shop Logo URL</Label>
                                    <div className="relative group">
                                        <ImageIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-700 group-hover:text-blue-500 transition-colors" />
                                        <Input
                                            value={shopLogoUrl}
                                            onChange={(e) => setShopLogoUrl(e.target.value)}
                                            className="h-16 pl-14 bg-zinc-950 border-white/5 focus:border-blue-500/30 rounded-2xl font-bold text-white transition-all text-sm font-mono"
                                            placeholder="https://imgur.com/logo.png"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 ml-1">Shop Address</Label>
                                <div className="relative group">
                                    <MapPin className="absolute left-5 top-6 h-4 w-4 text-zinc-700 group-hover:text-blue-500 transition-colors" />
                                    <textarea
                                        value={shopAddress}
                                        onChange={(e) => setShopAddress(e.target.value)}
                                        className="w-full min-h-[140px] pl-14 pt-5 bg-zinc-950 border border-white/5 focus:border-blue-500/30 rounded-[2rem] font-bold text-zinc-400 text-sm outline-none transition-all resize-none leading-relaxed"
                                        placeholder="123 Shoe Plaza, Main Blvd..."
                                    />
                                </div>
                            </div>

                            <Button
                                onClick={handleSaveProfile}
                                disabled={saving}
                                className="h-16 px-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-[11px] font-black uppercase tracking-[0.3em] text-white shadow-2xl shadow-blue-500/20 transition-all border-none active:scale-95"
                            >
                                {saving ? (
                                    <><div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" /> Saving...</>
                                ) : (
                                    <><Save className="mr-3 h-4 w-4" /> Save Profile</>
                                )}
                            </Button>
                        </TabsContent>

                        <TabsContent value="barcodes" className="space-y-10 mt-0 animate-in fade-in slide-in-from-left-4 duration-500">
                            <div className="p-10 rounded-[2rem] bg-black border border-gold/10 space-y-8 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 blur-3xl rounded-full" />
                                <div className="flex items-center justify-between">
                                    <div className="space-y-2">
                                        <h3 className="font-black uppercase text-sm tracking-[0.2em] text-white">Auto Barcode Generation</h3>
                                        <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">Automatically assign barcodes to new inventory.</p>
                                    </div>
                                    <button
                                        onClick={() => setBarcodeAutoGen(!barcodeAutoGen)}
                                        className={`w-16 h-8 rounded-full transition-all duration-500 relative ${barcodeAutoGen ? 'bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.3)]' : 'bg-zinc-800'}`}
                                    >
                                        <div className={`absolute top-1 w-6 h-6 transition-all duration-500 shadow-xl rounded-full ${barcodeAutoGen ? 'left-9 bg-black' : 'left-1 bg-zinc-400'}`} />
                                    </button>
                                </div>
                                <div className="h-px w-full bg-white/5" />
                                <div className="flex items-center gap-6 text-zinc-700">
                                    <Printer className="h-12 w-12 text-blue-500/20" />
                                    <p className="text-[10px] uppercase font-black tracking-[0.2em] leading-loose max-w-md">
                                        SYSTEM PREFERENCE IMPACTS INVENTORY MANAGEMENT. <br />
                                        <span className="text-blue-500 underline cursor-pointer hover:text-white transition-colors">VIEW BARCODE FORMAT</span>
                                    </p>
                                </div>
                            </div>

                            <Button
                                onClick={handleSaveProfile}
                                disabled={saving}
                                className="h-16 px-12 rounded-2xl bg-zinc-950 border border-white/10 hover:border-blue-500/30 hover:bg-black text-[11px] font-black uppercase tracking-[0.3em] text-zinc-500 hover:text-white transition-all"
                            >
                                {saving ? <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Save Update"}
                            </Button>
                        </TabsContent>

                        <TabsContent value="security" className="space-y-10 mt-0 animate-in fade-in slide-in-from-left-4 duration-500">
                            <div className="grid grid-cols-2 gap-10">
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 ml-1">New Access Key</Label>
                                    <Input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="h-16 bg-zinc-950 border-white/5 focus:border-blue-500/30 rounded-2xl font-black text-white transition-all"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700 ml-1">Confirm Access Key</Label>
                                    <Input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="h-16 bg-zinc-950 border-white/5 focus:border-blue-500/30 rounded-2xl font-black text-white transition-all"
                                    />
                                </div>
                            </div>

                            <div className="p-8 rounded-2xl bg-zinc-950 border border-white/5 flex items-center gap-6">
                                <div className="h-12 w-12 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-500 shrink-0">
                                    <Shield className="h-6 w-6" />
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-white mb-1">Security Sync</h4>
                                    <p className="text-[10px] uppercase font-black text-zinc-700 tracking-tighter">Updating passwords will require all devices to sign in again.</p>
                                </div>
                            </div>

                            <Button
                                onClick={handleChangePassword}
                                disabled={saving || !newPassword}
                                className="h-16 px-12 rounded-2xl bg-red-950/20 border border-red-500/20 hover:bg-red-600 hover:text-white text-[11px] font-black uppercase tracking-[0.3em] text-red-500 transition-all shadow-xl shadow-red-900/10"
                            >
                                {saving ? (
                                    <><div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" /> Syncing...</>
                                ) : (
                                    <>Change Password</>
                                )}
                            </Button>
                        </TabsContent>
                    </div>
                </Tabs>
            </div>
        </div>
    );
}
