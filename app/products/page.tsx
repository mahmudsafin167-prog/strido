import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { StoreProductGrid } from "@/components/store/StoreProductGrid";

export default function ProductsPage() {
    return (
        <div className="min-h-screen bg-background text-foreground animate-in fade-in duration-500">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-40">
                <div className="mb-16 space-y-4">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/5 dark:bg-blue-500/10 border border-black/5 dark:border-blue-500/20 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600 dark:text-blue-400">
                        Full Collection
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase text-black dark:text-white">
                        All <span className="text-zinc-400 dark:text-blue-500">Products.</span>
                    </h1>
                    <p className="text-zinc-500 text-lg max-w-xl font-medium">
                        Browse our complete lineup of performance and lifestyle silhouette.
                    </p>
                </div>

                <StoreProductGrid />
            </main>

            <Footer />
        </div>
    );
}
