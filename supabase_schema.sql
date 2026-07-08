-- Create menu table
CREATE TABLE IF NOT EXISTS menu (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  lunch_veg TEXT,
  lunch_nonveg TEXT,
  dinner_veg TEXT,
  dinner_nonveg TEXT,
  price INTEGER DEFAULT 70,
  lunch_cutoff TEXT DEFAULT '11:00',
  dinner_cutoff TEXT DEFAULT '18:00'
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  meal TEXT NOT NULL CHECK (meal IN ('lunch', 'dinner')),
  choice TEXT NOT NULL CHECK (choice IN ('veg', 'nonveg')),
  student_name TEXT NOT NULL,
  room_no TEXT NOT NULL,
  screenshot_url TEXT,
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_code_url TEXT
);

-- Insert a default row in settings if none exists
INSERT INTO settings (id, qr_code_url)
SELECT gen_random_uuid(), NULL
WHERE NOT EXISTS (SELECT 1 FROM settings);

-- Enable Row Level Security (RLS) on tables
ALTER TABLE menu ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for menu
CREATE POLICY "Allow public read access to menu" ON menu
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Allow service role full access to menu" ON menu
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- RLS Policies for orders
CREATE POLICY "Allow service role full access to orders" ON orders
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- RLS Policies for settings
CREATE POLICY "Allow public read access to settings" ON settings
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Allow service role full access to settings" ON settings
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Create Supabase Storage bucket 'uploads' if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO NOTHING;

-- RLS Policies for Storage (storage.objects)
CREATE POLICY "Allow public read access to uploads bucket" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'uploads');

CREATE POLICY "Allow service role full access to uploads bucket" ON storage.objects
  FOR ALL TO service_role USING (bucket_id = 'uploads') WITH CHECK (bucket_id = 'uploads');

-- Scheduled cleanup trigger (if pg_cron is enabled in Supabase)
-- Select cron.schedule('cleanup-old-orders', '0 0 * * *', $$ DELETE FROM public.orders WHERE date < current_date - interval '7 days' $$);
