-- Create settings table for shop configuration
CREATE TABLE IF NOT EXISTS public.settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shop_name TEXT DEFAULT 'Strido Footwear',
    shop_address TEXT DEFAULT 'Main Street, City',
    shop_logo_url TEXT,
    barcode_auto_gen BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insert default settings if not exists
INSERT INTO public.settings (id, shop_name, shop_address)
SELECT uuid_generate_v4(), 'Strido Footwear', 'Main Street, City'
WHERE NOT EXISTS (SELECT 1 FROM public.settings LIMIT 1);
