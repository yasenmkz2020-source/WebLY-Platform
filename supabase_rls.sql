-- 🛠️ FIX RLS POLICIES FOR SECURE DATA ACCESS

-- 1️⃣ FUNNELS TABLE
ALTER TABLE funnels ENABLE ROW LEVEL SECURITY;

-- Allow Users to View THEIR OWN Funnels
DROP POLICY IF EXISTS "select_own_funnels" ON funnels;
CREATE POLICY "select_own_funnels" 
ON funnels FOR SELECT 
USING (auth.uid() = user_id);

-- Allow Users to Create Funnels (Assigning their own ID)
DROP POLICY IF EXISTS "insert_own_funnels" ON funnels;
CREATE POLICY "insert_own_funnels" 
ON funnels FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Allow Users to Update THEIR OWN Funnels
DROP POLICY IF EXISTS "update_own_funnels" ON funnels;
CREATE POLICY "update_own_funnels" 
ON funnels FOR UPDATE 
USING (auth.uid() = user_id);

-- Allow Users to Delete THEIR OWN Funnels
DROP POLICY IF EXISTS "delete_own_funnels" ON funnels;
CREATE POLICY "delete_own_funnels" 
ON funnels FOR DELETE 
USING (auth.uid() = user_id);


-- 2️⃣ PAGES TABLE (If you linked Pages to User)
-- (Ensure 'pages' table has a 'user_id' column for this to work!)
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_pages" ON pages;
CREATE POLICY "select_own_pages" 
ON pages FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_pages" ON pages;
CREATE POLICY "insert_own_pages" 
ON pages FOR INSERT 
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_pages" ON pages;
CREATE POLICY "update_own_pages" 
ON pages FOR UPDATE 
USING (auth.uid() = user_id);
