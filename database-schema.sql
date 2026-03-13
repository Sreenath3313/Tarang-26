-- ============================================================
-- AI Campus Guardian — Full Database Schema
-- Run this entire script in Supabase SQL Editor
-- ============================================================

-- 1. MOOD CHECK-INS TABLE (stores student daily check-ins)
CREATE TABLE IF NOT EXISTS mood_checkins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  mood TEXT NOT NULL CHECK (mood IN ('happy', 'neutral', 'stressed', 'overwhelmed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. COMPLAINTS TABLE (students raise, admin/mentor can view)
CREATE TABLE IF NOT EXISTS complaints (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT DEFAULT 'general' CHECK (category IN ('academic', 'hostel', 'mental_health', 'general', 'food', 'infrastructure')),
  is_anonymous BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- 3. MENTOR-STUDENT ASSIGNMENTS (mentor assigns/manages students)
CREATE TABLE IF NOT EXISTS mentor_students (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  mentor_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  student_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT,
  UNIQUE(mentor_id, student_id)
);

-- 4. HOSTEL ROOMS TABLE (admin manages hostel data)
CREATE TABLE IF NOT EXISTS hostel_rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  block_name TEXT NOT NULL,
  room_number TEXT NOT NULL,
  capacity INTEGER DEFAULT 2,
  occupied INTEGER DEFAULT 0,
  hostel_type TEXT DEFAULT 'boys' CHECK (hostel_type IN ('boys', 'girls', 'pg')),
  wifi_status TEXT DEFAULT 'active' CHECK (wifi_status IN ('active', 'issue', 'offline')),
  power_status TEXT DEFAULT 'active' CHECK (power_status IN ('active', 'maintenance', 'issue')),
  water_status TEXT DEFAULT 'active' CHECK (water_status IN ('active', 'issue', 'offline')),
  meals_status TEXT DEFAULT 'served' CHECK (meals_status IN ('served', 'delayed', 'unavailable')),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. FACILITY ALERTS TABLE (admin sees and resolves)
CREATE TABLE IF NOT EXISTS facility_alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  block_name TEXT NOT NULL,
  issue TEXT NOT NULL,
  severity TEXT DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high')),
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES auth.users(id)
);

-- ============================================================
-- SEED DATA — Hostel Rooms
-- ============================================================
INSERT INTO hostel_rooms (block_name, room_number, capacity, occupied, hostel_type, wifi_status, power_status, water_status, meals_status) VALUES
  ('Boys Hostel A (Block 1)', 'A-101', 4, 4, 'boys', 'active', 'active', 'active', 'served'),
  ('Boys Hostel A (Block 1)', 'A-102', 4, 3, 'boys', 'active', 'active', 'active', 'served'),
  ('Boys Hostel A (Block 1)', 'A-103', 4, 4, 'boys', 'active', 'active', 'active', 'served'),
  ('Boys Hostel B (Block 2)', 'B-101', 4, 4, 'boys', 'active', 'active', 'issue', 'served'),
  ('Boys Hostel B (Block 2)', 'B-102', 4, 3, 'boys', 'active', 'active', 'issue', 'served'),
  ('Girls Hostel A (Block 3)', 'C-101', 3, 3, 'girls', 'active', 'maintenance', 'active', 'served'),
  ('Girls Hostel A (Block 3)', 'C-102', 3, 2, 'girls', 'active', 'maintenance', 'active', 'served'),
  ('Girls Hostel B (Block 4)', 'D-101', 3, 3, 'girls', 'issue', 'active', 'active', 'delayed'),
  ('Girls Hostel B (Block 4)', 'D-102', 3, 2, 'girls', 'issue', 'active', 'active', 'delayed'),
  ('PG Research Block', 'PG-101', 1, 1, 'pg', 'active', 'active', 'active', 'served'),
  ('PG Research Block', 'PG-102', 1, 1, 'pg', 'active', 'active', 'active', 'served')
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED DATA — Facility Alerts
-- ============================================================
INSERT INTO facility_alerts (block_name, issue, severity, status) VALUES
  ('Boys Hostel B', 'Water pressure drop reported on Floor 2', 'high', 'open'),
  ('Girls Hostel B', 'WiFi router offline — Floor 2', 'medium', 'open'),
  ('Girls Hostel A — Block 3', 'Generator maintenance scheduled for Sunday', 'low', 'open')
ON CONFLICT DO NOTHING;

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE mood_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE mentor_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE hostel_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE facility_alerts ENABLE ROW LEVEL SECURITY;

-- MOOD CHECKINS: Students can insert/view their own, mentors/admins can view all
CREATE POLICY "Students can insert their own mood" ON mood_checkins FOR INSERT WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Students can view their own mood" ON mood_checkins FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Mentors and admins can view all moods" ON mood_checkins FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('mentor', 'admin'))
);

-- COMPLAINTS: Students insert their own, mentors/admins view all
CREATE POLICY "Students can insert complaints" ON complaints FOR INSERT WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Students can view own complaints" ON complaints FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Mentors and admins can view all complaints" ON complaints FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('mentor', 'admin'))
);
CREATE POLICY "Admins can update complaint status" ON complaints FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- MENTOR STUDENTS: Mentors manage their own students, admins see all
CREATE POLICY "Mentors can manage their students" ON mentor_students FOR ALL USING (auth.uid() = mentor_id);
CREATE POLICY "Admins can view all mentor_students" ON mentor_students FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Students can see their mentor" ON mentor_students FOR SELECT USING (auth.uid() = student_id);

-- HOSTEL ROOMS: Anyone authenticated can view, only admins can modify
CREATE POLICY "Authenticated users can view hostels" ON hostel_rooms FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can modify hostels" ON hostel_rooms FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- FACILITY ALERTS: Authenticated users can view, admins can modify
CREATE POLICY "Authenticated view alerts" ON facility_alerts FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admins manage alerts" ON facility_alerts FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================================
-- USERS TABLE RLS FIX (allow mentors/admins to read all users)
-- ============================================================
-- If the current policy blocks mentor reading students:
DROP POLICY IF EXISTS "Allow users to read own profile" ON public.users;
DROP POLICY IF EXISTS "Users can view their own data" ON public.users;
DROP POLICY IF EXISTS "Mentors can view students" ON public.users;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;

-- Recreate with proper rules  
CREATE POLICY "All authenticated users can read users" ON public.users
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Service role can insert users" ON public.users
  FOR INSERT WITH CHECK (TRUE);
