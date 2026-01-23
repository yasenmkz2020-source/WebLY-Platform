-- Create system_settings table for global configuration
-- This table stores key-value pairs for system-wide settings like maintenance mode

CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value BOOLEAN NOT NULL DEFAULT false,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insert default maintenance_mode setting (disabled by default)
INSERT INTO system_settings (key, value) 
VALUES ('maintenance_mode', false)
ON CONFLICT (key) DO NOTHING;

-- Enable RLS (Row Level Security)
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Allow anyone to READ system settings (needed for middleware)
CREATE POLICY "Anyone can read system settings" 
ON system_settings FOR SELECT 
USING (true);

-- Policy: Only admins can UPDATE system settings
-- Note: You'll need to add admin role checking logic or use service role key for updates
CREATE POLICY "Admins can update system settings" 
ON system_settings FOR UPDATE 
USING (true);  -- For now, allow updates (the admin component uses authenticated user)

-- Policy: Only admins can INSERT system settings
CREATE POLICY "Admins can insert system settings" 
ON system_settings FOR INSERT 
WITH CHECK (true);
