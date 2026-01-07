import { Sidebar } from "@/components/dashboard/Sidebar";
import { AuthProvider } from "@/components/auth/AuthProvider";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthProvider>
            <div className="min-h-screen bg-background dark">
                <Sidebar />
                <main className="pl-64 p-8">
                    {children}
                </main>
            </div>
        </AuthProvider>
    );
}
