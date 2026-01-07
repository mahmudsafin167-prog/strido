export type FlatShoeItem = {
    id: number;
    model_id: number;
    name: string;
    brand: string;
    color: string;
    size: number;
    size_id: number;
    price: number;
    stock: number;
    barcode?: string | null;
    image_url?: string;
};

export type ProductVariant = {
    id: string; // Unique ID (model_id + color_name)
    model_id: number;
    name: string;
    brand: string;
    price: number;
    color: string;
    image_url?: string;
    secondary_image_url?: string;
    sizes: {
        size_id: number;
        size: number;
        stock: number;
        barcode?: string | null;
    }[];
};
