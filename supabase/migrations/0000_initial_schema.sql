-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS TABLE (Extending Supabase Auth)
CREATE TYPE user_role AS ENUM ('student', 'mentor', 'admin');

CREATE TABLE public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    email TEXT NOT NULL UNIQUE,
    department TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- MENTOR ASSIGNMENTS
CREATE TABLE public.mentor_assignments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    mentor_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(student_id)
);

-- MOOD CHECK-INS
CREATE TYPE mood_status AS ENUM ('happy', 'neutral', 'stressed', 'overwhelmed');

CREATE TABLE public.mood_checkins (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    mood mood_status NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- STUDENT BEHAVIOR / ACADEMIC METRICS
CREATE TABLE public.student_metrics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    attendance_rate DECIMAL(5, 2) NOT NULL, -- Percentage 0-100
    gpa DECIMAL(3, 2) NOT NULL,
    engagement_score INTEGER NOT NULL, -- 0-100 indicating LMS activity
    isolation_score INTEGER NOT NULL, -- 0-100 indicating participation dropped
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- AI PREDICTED RISK SCORES
CREATE TYPE risk_level AS ENUM ('safe', 'monitor', 'high_risk', 'critical');

CREATE TABLE public.risk_predictions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    score INTEGER NOT NULL, -- 0-100
    level risk_level NOT NULL,
    explanation TEXT,
    predicted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- INTERVENTIONS (Mentors -> Students)
CREATE TABLE public.interventions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    mentor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    action_items TEXT[],
    status TEXT DEFAULT 'open', -- open, resolved, canceled
    scheduled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- CAMPUS RESOURCES
CREATE TABLE public.campus_resources (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    resource_type TEXT NOT NULL, -- 'hostel', 'facility_energy'
    metric_value DECIMAL(10, 2) NOT NULL, -- e.g., 85% occupancy, 500 kWh
    location TEXT NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ANONYMOUS HELP REQUESTS
CREATE TABLE public.help_requests (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    student_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_anonymous BOOLEAN DEFAULT true,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

--------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
--------------------------------------------------------------------------------

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mood_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interventions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;

-- 1. Users can read their own profile. Mentors/Admins can read any profile.
CREATE POLICY "Users view own profile, admins/mentors view all"
    ON public.users FOR SELECT
    USING (
        auth.uid() = id OR
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role IN ('mentor', 'admin'))
    );

CREATE POLICY "Users update own profile"
    ON public.users FOR UPDATE
    USING (auth.uid() = id);

-- 2. Mood Check-ins: Students can view/insert their own. Mentors assigned to them can view. Admins can view all.
CREATE POLICY "Students insert own mood"
    ON public.mood_checkins FOR INSERT
    WITH CHECK (auth.uid() = student_id);

CREATE POLICY "View mood checkins"
    ON public.mood_checkins FOR SELECT
    USING (
        auth.uid() = student_id OR
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin') OR
        EXISTS (SELECT 1 FROM public.mentor_assignments ma WHERE ma.mentor_id = auth.uid() AND ma.student_id = mood_checkins.student_id)
    );

-- 3. Risk Predictions: Only Mentors and Admins can view.
CREATE POLICY "View risk predictions"
    ON public.risk_predictions FOR SELECT
    USING (
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role IN ('mentor', 'admin'))
    );

-- 4. Interventions: Mentors manage their assigned interventions. Admins view all. Students view their own.
CREATE POLICY "View interventions"
    ON public.interventions FOR SELECT
    USING (
        auth.uid() = student_id OR
        auth.uid() = mentor_id OR
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
    );

CREATE POLICY "Mentors insert interventions"
    ON public.interventions FOR INSERT
    WITH CHECK (auth.uid() = mentor_id);

CREATE POLICY "Mentors update interventions"
    ON public.interventions FOR UPDATE
    USING (auth.uid() = mentor_id);

-- 5. Campus Resources: Only admins can view/manage.
CREATE POLICY "Admins manage resources"
    ON public.campus_resources FOR ALL
    USING (
        EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
    );
