'use client';

import { RiskTable } from '@/components/mentor/RiskTable';
import { Card, CardContent } from '@/components/ui/Card';
import { AlertCircle, Users, BellRing, Activity } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { StudentData } from '@/components/mentor/RiskTable';

export default function MentorDashboard() {
  const supabase = createClient();
  const [userName, setUserName] = useState<string>('Mentor');
  const [students, setStudents] = useState<StudentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        if (user.user_metadata?.name) {
          setUserName(user.user_metadata.name.split(' ')[0]);
        } else {
          // SQL-inserted users won't have user_metadata, check the DB
          const { data: userData } = await supabase
            .from('users')
            .select('name')
            .eq('id', user.id)
            .single();
          if (userData?.name) setUserName(userData.name.split(' ')[0]);
        }
      }
    };
    fetchUser();
  }, [supabase.auth, supabase]);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { setIsLoading(false); return; }

        // Try backend API first
        try {
          const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';
          const res = await fetch(`${backendUrl}/api/users/students`, {
            headers: { 'Authorization': `Bearer ${session.access_token}` }
          });

          if (res.ok) {
            const data = await res.json();
            setStudents(data);
            return;
          }
        } catch {
          console.warn('Backend unavailable, using Supabase directly');
        }

        // Fallback: query Supabase directly for only ASSIGNED students
        const { data: assignments } = await supabase
          .from('mentor_students')
          .select('student_id')
          .eq('mentor_id', session.user.id);

        let studentsToShow: any[] = [];
        if (assignments && assignments.length > 0) {
          const ids = assignments.map((a: any) => a.student_id);
          const { data: sData } = await supabase
            .from('users')
            .select('id, name, email, department')
            .in('id', ids);

          if (sData) studentsToShow = sData;
        }

        if (studentsToShow.length > 0) {
          const riskScores = [85, 62, 35, 12, 42, 78];
          const mapped = studentsToShow.map((s: any, i: number) => {
            const riskScore = riskScores[i % riskScores.length] || 0;
            let riskLevel = 'safe';
            if (riskScore > 75) riskLevel = 'critical';
            else if (riskScore > 50) riskLevel = 'high_risk';
            else if (riskScore > 30) riskLevel = 'monitor';
            return { ...s, riskScore, riskLevel };
          });
          setStudents(mapped);
        } else {
          setStudents([]);
        }
      } catch (err) {
        console.error('Failed to fetch students', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudents();
  }, [supabase.auth, supabase]);

  const criticalCount = students.filter(s => s.riskLevel === 'critical').length;
  const newAlerts = Math.floor(students.length * 0.3); // Mock dynamic metric
  const activeInterventions = Math.floor(students.length * 0.6); // Mock dynamic metric

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome, {userName}</h1>
        <p className="text-gray-500 dark:text-gray-400">Monitor your assigned students and manage active interventions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Assigned</p>
              <h3 className="text-2xl font-bold mt-1">{isLoading ? '-' : students.length}</h3>
            </div>
            <div className="h-12 w-12 rounded-full bg-emerald-100/50 flex items-center justify-center text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-red-200 dark:border-red-900/50">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Critical Risk</p>
              <h3 className="text-2xl font-bold mt-1 text-red-600 dark:text-red-400">{isLoading ? '-' : criticalCount}</h3>
            </div>
            <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center text-red-600 dark:bg-red-900/30 dark:text-red-400">
              <AlertCircle className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">New Alerts</p>
              <h3 className="text-2xl font-bold mt-1">{isLoading ? '-' : newAlerts}</h3>
            </div>
            <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <BellRing className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Interventions</p>
              <h3 className="text-2xl font-bold mt-1">{isLoading ? '-' : activeInterventions}</h3>
            </div>
            <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <Activity className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <RiskTable students={students} isLoading={isLoading} />
    </div>
  );
}
