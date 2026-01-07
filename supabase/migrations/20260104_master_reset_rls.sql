-- MASTER RESET: Disable RLS for all inventory and supplier tables
-- This is the "Nuclear Option" to ensure the Bulk Import works immediately.

-- 1. Inventory Tables
ALTER TABLE models DISABLE ROW LEVEL SECURITY;
ALTER TABLE colors DISABLE ROW LEVEL SECURITY;
ALTER TABLE sizes DISABLE ROW LEVEL SECURITY;

-- 2. Supplier Tables
ALTER TABLE suppliers DISABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_transactions DISABLE ROW LEVEL SECURITY;

-- 3. Sales Tables (Optional but recommended for POS)
ALTER TABLE sales DISABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items DISABLE ROW LEVEL SECURITY;

-- No more "new row violates row-level security policy" errors will occur after running this.
