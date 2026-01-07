import { CartSection } from "@/components/pos/CartSection";
import { ProductSection } from "@/components/pos/ProductSection";

export default function POSPage() {
    return (
        <div className="flex h-[calc(100vh-2rem)] gap-6 p-2">
            <div className="flex-1 h-full min-w-0">
                <ProductSection />
            </div>
            <div className="w-[400px] h-full shrink-0">
                <CartSection />
            </div>
        </div>
    );
}
