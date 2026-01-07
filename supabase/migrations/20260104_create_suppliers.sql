-- Create Suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Supplier Transactions table (Memos)
CREATE TABLE IF NOT EXISTS supplier_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
    memo_number TEXT NOT NULL,
    total_amount NUMERIC NOT NULL DEFAULT 0,
    paid_amount NUMERIC NOT NULL DEFAULT 0,
    due_amount NUMERIC GENERATED ALWAYS AS (total_amount - paid_amount) STORED,
    date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add cost_price to sizes table for profit tracking
ALTER TABLE sizes ADD COLUMN IF NOT EXISTS cost_price NUMERIC DEFAULT 0;

-- Enable Row Level Security (RLS) - Optional but recommended
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_transactions ENABLE ROW LEVEL SECURITY;

-- Simple policies (allowing all for now as this is a dashboard context)
CREATE POLICY "Allow all on suppliers" ON suppliers FOR ALL USING (true);
CREATE POLICY "Allow all on supplier_transactions" ON supplier_transactions FOR ALL USING (true);
