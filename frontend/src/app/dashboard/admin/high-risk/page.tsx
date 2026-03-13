'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Search, Filter, AlertTriangle, Eye, ArrowUpDown, Bell } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminHighRiskPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchHighRiskStudents = async () => {
      setIsLoading(true);
      
      try {
        // 1. Fetch all students
        const { data: usersData } = await supabase
          .from('users')
          .select('id, name, department')
          .eq('role', 'student');
          
        if (!usersData || usersData.length === 0) {
          setStudents([]);
          setIsLoading(false);
          return;
        }

        // 2. Fetch all academic records
        const { data: academicsData } = await supabase
          .from('academic_records')
          .select('*');
        const acMap = academicsData ? Object.fromEntries(academicsData.map(a => [a.student_id, a])) : {};

        // 3. Fetch all mood checkins
        const { data: moodsData } = await supabase
          .from('mood_checkins')
          .select('*')
          .order('created_at', { ascending: false });
        
        const moodMap: Record<string, any[]> = {};
        moodsData?.forEach(m => {
          if (!moodMap[m.student_id]) moodMap[m.student_id] = [];
          moodMap[m.student_id].push(m);
        });

        // 4. Calculate Risk
        const moodScoreMap: Record<string, number> = { happy: 10, neutral: 30, stressed: 65, overwhelmed: 85 };
        const evaluatedStudents = [];

        for (const user of usersData) {
          const academics = acMap[user.id];
          const moods = moodMap[user.id] || [];
          
          let calcScore = 40;
          let oCount = 0;
          let sCount = 0;

          if (moods.length > 0) {
            const latest = moods[0];
            calcScore = moodScoreMap[latest.mood] ?? 40;
            oCount = moods.filter(m => m.mood === 'overwhelmed').length;
            sCount = moods.filter(m => m.mood === 'stressed').length;
          }

          let finalScore = calcScore;
          let pFactor = "No significant distress patterns detected.";

          const hasHighBacklogs = academics && academics.backlogs > 3;
          const hasLowAttendance = academics && academics.attendance_percentage < 75;

          if (hasHighBacklogs && hasLowAttendance) {
            finalScore = Math.max(calcScore, 85);
            pFactor = `Attendance dropped to ${academics.attendance_percentage}%, ${academics.backlogs} failed subjects.`;
          } else if (hasHighBacklogs || hasLowAttendance) {
            finalScore = Math.max(calcScore, 65);
            pFactor = hasHighBacklogs 
              ? `Academic struggle: ${academics.backlogs} failed subjects.`
              : `Attendance dropped below threshold (${academics.attendance_percentage}%).`;
          } else if (oCount >= 2) {
            finalScore = Math.max(calcScore, 75);
            pFactor = `Submitted "Overwhelmed" mood check-ins ${oCount} times recently.`;
          } else if (sCount >= 2) {
            finalScore = Math.max(calcScore, 50);
            pFactor = `Submitted "Stressed" mood check-ins ${sCount} times recently.`;
          }
          
          if (finalScore > 50) {
            evaluatedStudents.push({
              id: user.id,
              name: user.name || 'Unknown Student',
              department: user.department || 'General',
              score: finalScore,
              level: finalScore > 75 ? 'critical' : 'high_risk',
              explanation: pFactor,
              predicted_at: new Date().toISOString()
            });
          }
        }
        
        evaluatedStudents.sort((a, b) => b.score - a.score);
        setStudents(evaluatedStudents);

      } catch (err) {
        console.error("Error calculating risk", err);
      }
      
      setIsLoading(false);
    };

    fetchHighRiskStudents();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center">
            <AlertTriangle className="mr-3 h-8 w-8 text-red-500" />
            High Risk Students
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Campus-wide registry of students flagged by Explainable AI.</p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
        </div>
      </div>

      <Card className="border-t-4 border-t-red-500 shadow-xl border-x-0 border-b-0">
        <CardHeader>
          <CardTitle>Critical & High Risk Roster</CardTitle>
          <CardDescription>Generated by AI predictions on {new Date().toLocaleDateString()}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-900 border-y border-gray-200 dark:border-gray-800">
                <tr>
                  <th className="px-6 py-3 font-medium">Student Name</th>
                  <th className="px-6 py-3 font-medium">Department</th>
                  <th className="px-6 py-3 font-medium cursor-pointer flex items-center">Risk Score <ArrowUpDown className="ml-1 h-3 w-3" /></th>
                  <th className="px-6 py-3 font-medium">Primary AI Reason</th>
                  <th className="px-6 py-3 font-medium">Identified At</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-950">
                {isLoading ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-500">Scanning campus records...</td></tr>
                ) : students.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-emerald-600 font-medium">No high risk students identified across campus.</td></tr>
                ) : students.map((student) => {
                  return (
                    <tr key={student.id} className="hover:bg-red-50/50 dark:hover:bg-red-900/10 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white flex items-center whitespace-nowrap">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center mr-3 font-bold text-xs ${student.level === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300'}`}>
                          {student.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                        </div>
                        {student.name}
                      </td>
                      <td className="px-6 py-4 text-gray-500 dark:text-gray-400 whitespace-nowrap">{student.department}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className="font-bold mr-2">{student.score}</span>
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${student.level === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'}`}>
                            {student.level === 'critical' ? 'CRITICAL' : 'HIGH RISK'}
                          </span>
                        </div>
                        <div className="w-full max-w-[120px] h-1.5 bg-gray-200 rounded-full mt-2 dark:bg-gray-800">
                          <div 
                            className={`h-1.5 rounded-full ${student.level === 'critical' ? 'bg-red-500' : 'bg-amber-500'}`}
                            style={{ width: `${student.score}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate text-gray-600 dark:text-gray-300" title={student.explanation}>
                        {student.explanation}
                      </td>
                      <td className="px-6 py-4 text-gray-500 dark:text-gray-400 whitespace-nowrap text-xs">
                        {new Date(student.predicted_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <Button variant="outline" size="sm" className="h-8">
                          Assign Mentor
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
