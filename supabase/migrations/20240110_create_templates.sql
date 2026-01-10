-- Create the funnel_templates table
CREATE TABLE IF NOT EXISTS public.funnel_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    content JSONB,
    thumbnail TEXT,
    is_system BOOLEAN DEFAULT false,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.funnel_templates ENABLE ROW LEVEL SECURITY;

-- Policy: Admin can do everything (Adjust checks as needed, e.g. using a dedicated admin role or email check)
-- For simple setup: Allow read access to authenticated users
CREATE POLICY "Enable read access for all users" ON public.funnel_templates
    FOR SELECT USING (auth.role() = 'authenticated');

-- Policy: Allow insert/update/delete only for specific methods or admins (Simplified here)
CREATE POLICY "Enable all access for master admins" ON public.funnel_templates
    FOR ALL USING (auth.jwt() ->> 'email' IN ('yasinzlitni@gmail.com', 'admin@webly.ly'));

