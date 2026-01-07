import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
    id: string; // Unique ID (e.g. size_id)
    model_id: number;
    name: string;
    brand: string;
    color: string;
    size: number;
    price: number;
    quantity: number;
    size_id: number; // For DB reference
    image_url?: string;
    maxStock: number;
};

type CartState = {
    items: CartItem[];
    addToCart: (item: Omit<CartItem, "quantity">) => void;
    removeFromCart: (id: string) => void;
    updateQuantity: (id: string, delta: number) => void;
    clearCart: () => void;
    total: () => number;
};

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            addToCart: (newItem) => {
                set((state) => {
                    const existing = state.items.find((i) => i.id === newItem.id);
                    if (existing) {
                        if (existing.quantity >= existing.maxStock) return state; // Don't exceed stock
                        return {
                            items: state.items.map((i) =>
                                i.id === newItem.id ? { ...i, quantity: i.quantity + 1 } : i
                            ),
                        };
                    }
                    return { items: [...state.items, { ...newItem, quantity: 1 }] };
                });
            },
            removeFromCart: (id) =>
                set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
            updateQuantity: (id, delta) =>
                set((state) => ({
                    items: state.items
                        .map((i) => {
                            if (i.id === id) {
                                const newQty = i.quantity + delta;
                                if (newQty > i.maxStock) return i; // Cap at max stock
                                return { ...i, quantity: newQty };
                            }
                            return i;
                        })
                        .filter((i) => i.quantity > 0),
                })),
            clearCart: () => set({ items: [] }),
            total: () => {
                return get().items.reduce((acc, item) => acc + item.price * item.quantity, 0);
            },
        }),
        {
            name: "strido-cart-storage",
        }
    )
);
