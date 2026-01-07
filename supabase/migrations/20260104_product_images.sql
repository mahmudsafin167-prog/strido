-- Create product_images table to support multiple photos per color variant
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    color_id UUID NOT NULL,
    image_url TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Note: We are assuming color_id links to the colors table ID.
-- If colors table uses model_id + color_name as PK, we should adjust.
-- For now, let's also ensure the colors table has an image_url column for the main thumbnail.
ALTER TABLE public.colors ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_product_images_color_id ON public.product_images(color_id);
