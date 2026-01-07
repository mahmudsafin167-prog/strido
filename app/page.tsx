import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Footer } from "@/components/landing/Footer";
import { StoreProductGrid } from "@/components/store/StoreProductGrid";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground tracking-tight">
      <Navbar />
      <Hero />

      <section className="max-w-7xl mx-auto px-6 py-40" id="shop">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-24">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/5 dark:bg-blue-500/10 border border-black/5 dark:border-blue-500/20 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600 dark:text-blue-400">
              Curated Collection
            </div>
            <h2 className="text-6xl md:text-8xl font-black tracking-tighter leading-none text-black dark:text-white">
              LATEST <span className="text-zinc-400 dark:text-blue-500">DROPS.</span>
            </h2>
            <p className="text-zinc-500 text-xl max-w-xl font-medium leading-relaxed">
              Elevate your rotation with our latest performance and lifestyle silhouttes.
            </p>
          </div>
        </div>

        <StoreProductGrid />
      </section>

      <Footer />
    </main>
  );
}
