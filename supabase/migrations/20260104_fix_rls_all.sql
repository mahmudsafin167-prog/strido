-- Enable RLS and add permissive policies for POS/Inventory management
-- Run this in the Supabase SQL Editor

-- 1. MODELS Table
ALTER TABLE models ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access to models" ON models;
CREATE POLICY "Public access to models" ON models FOR ALL USING (true) WITH CHECK (true);

-- 2. COLORS Table
ALTER TABLE colors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access to colors" ON colors;
CREATE POLICY "Public access to colors" ON colors FOR ALL USING (true) WITH CHECK (true);

-- 3. SIZES Table
ALTER TABLE sizes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access to sizes" ON sizes;
CREATE POLICY "Public access to sizes" ON sizes FOR ALL USING (true) WITH CHECK (true);

-- 4. SUPPLIERS Table
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access to suppliers" ON suppliers;
CREATE POLICY "Public access to suppliers" ON suppliers FOR ALL USING (true) WITH CHECK (true);

-- 5. SUPPLIER_TRANSACTIONS Table
ALTER TABLE supplier_transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public access to supplier_transactions" ON supplier_transactions;
CREATE POLICY "Public access to supplier_transactions" ON supplier_transactions FOR ALL USING (true) WITH CHECK (true);
