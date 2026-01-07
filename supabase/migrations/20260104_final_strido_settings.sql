-- Drop existing if any to ensure clean state
DROP TABLE IF EXISTS public.settings;

-- Create settings table with exact requested columns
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

-- Initialize with official shop data
INSERT INTO public.settings (shop_name, address, phone)
VALUES ('STRIDO', 'AMIN BHABAN, Charagali, Tongi, Gazipur', '01813563355');
