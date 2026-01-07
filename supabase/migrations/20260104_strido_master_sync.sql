-- STRIDO POS: Master Database Initialization & Sync
-- Run this script to ensure all tables are correctly configured

-- ========================
-- 1. SETTINGS TABLE
-- ========================
DROP TABLE IF EXISTS public.settings;
CREATE TABLE public.settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_name TEXT DEFAULT 'STRIDO',
    address TEXT DEFAULT 'AMIN BHABAN, Charagali, Tongi, Gazipur',
    phone TEXT DEFAULT '01813563355',
    logo_url TEXT,
    barcode_preferences JSONB DEFAULT '{"auto_gen": true}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO public.settings (shop_name, address, phone)
VALUES ('STRIDO', 'AMIN BHABAN, Charagali, Tongi, Gazipur', '01813563355');

-- ========================
-- 2. PRODUCT IMAGES TABLE (Gallery Support)
-- ========================
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    color_id UUID NOT NULL,
    image_url TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.colors ADD COLUMN IF NOT EXISTS image_url TEXT;
CREATE INDEX IF NOT EXISTS idx_product_images_color_id ON public.product_images(color_id);

-- ========================
-- 3. DISABLE RLS FOR DEVELOPMENT (Remove for Production)
-- ========================
ALTER TABLE models DISABLE ROW LEVEL SECURITY;
ALTER TABLE colors DISABLE ROW LEVEL SECURITY;
ALTER TABLE sizes DISABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers DISABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE sales DISABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE product_images DISABLE ROW LEVEL SECURITY;

-- ========================
-- VERIFICATION
-- ========================
-- After running, verify:
-- 1. Settings page loads without errors
-- 2. Bulk Image Uploader functions correctly
-- 3. Invoice printing shows STRIDO branding
