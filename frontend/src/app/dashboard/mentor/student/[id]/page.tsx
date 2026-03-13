'use client';

import { WellbeingChart } from '@/components/student/WellbeingChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Mail, Calendar, MapPin, AlertTriangle, ArrowLeft, Smile, Meh, Frown, BatteryWarning, Clock, User } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useParams } from 'next/navigation';

const moodScoreMap: Record<string, number> = {
  happy: 10, neutral: 30, stressed: 65, overwhelmed: 85,
};
const moodIconMap: Record<string, any> = {
  happy: Smile, neutral: Meh, stressed: Frown, overwhelmed: BatteryWarning,
};
const moodColorMap: Record<string, string> = {
  happy: 'text-emerald-500', neutral: 'text-emerald-500', stressed: 'text-amber-500', overwhelmed: 'text-red-500',
};

function getRiskInfo(score: number) {
  if (score > 75) return { label: 'Critical Risk', variant: 'destructive' as const, color: 'border-t-red-500' };
  if (score > 50) return { label: 'High Risk', variant: 'warning' as const, color: 'border-t-amber-500' };
  if (score > 25) return { label: 'Monitor', variant: 'secondary' as const, color: 'border-t-emerald-500' };
  return { label: 'Safe', variant: 'success' as const, color: 'border-t-emerald-500' };
}

export default function StudentProfilePage() {
  const supabase = createClient();
  const params = useParams();
  const studentId = params?.id as string;

  const [student, setStudent] = useState<any>(null);
  const [moodHistory, setMoodHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [latestMood, setLatestMood] = useState<string | null>(null);
  const [riskScore, setRiskScore] = useState(40);
  const [primaryFactor, setPrimaryFactor] = useState("No significant distress patterns detected recently.");
  const [suggestedAction, setSuggestedAction] = useState("Continue regular monitoring.");
  const [academicData, setAcademicData] = useState<any>(null);

  useEffect(() => {
    if (!studentId) return;

    const fetchStudentData = async () => {
      setIsLoading(true);
      try {
        // Fetch student profile
        const { data: userData } = await supabase
          .from('users')
          .select('id, name, email, department, role')
          .eq('id', studentId)
          .single();

        if (userData) setStudent(userData);

        // Fetch mood check-ins (most recent 10)
        const { data: moods } = await supabase
          .from('mood_checkins')
          .select('id, mood, created_at')
          .eq('student_id', studentId)
          .order('created_at', { ascending: false })
          .limit(10);

        let calcScore = 40;
        let oCount = 0;
        let sCount = 0;

        if (moods && moods.length > 0) {
          setMoodHistory(moods);
          const latest = moods[0];
          setLatestMood(latest.mood);
          calcScore = moodScoreMap[latest.mood] ?? 40;
          oCount = moods.filter((m: any) => m.mood === 'overwhelmed').length;
          sCount = moods.filter((m: any) => m.mood === 'stressed').length;
        }

        // Fetch academic records
        const { data: academics } = await supabase
          .from('academic_records')
          .select('attendance_percentage, backlogs')
          .eq('student_id', studentId)
          .single();
          
        if (academics) {
          setAcademicData(academics);
        }

        // ===== EXPLAINABLE AI RISK CALCULATION & DB SYNC =====
        let finalScore = calcScore;
        let pFactor = "No significant distress patterns detected recently.";
        let sAction = "Continue regular monitoring.";

        const hasHighBacklogs = academics && academics.backlogs > 3;
        const hasLowAttendance = academics && academics.attendance_percentage < 75;

        if (hasHighBacklogs && hasLowAttendance) {
          finalScore = Math.max(calcScore, 85);
          pFactor = `Attendance dropped to ${academics.attendance_percentage}%, ${academics.backlogs} failed subjects detected.`;
          sAction = "Schedule counselling session and assign academic mentor immediately.";
        } else if (hasHighBacklogs || hasLowAttendance) {
          finalScore = Math.max(calcScore, 65);
          pFactor = hasHighBacklogs 
            ? `Academic struggle: ${academics.backlogs} failed subjects detected.`
            : `Attendance dropped below threshold (${academics.attendance_percentage}%).`;
          sAction = "Initiate academic check-in and review course load.";
        } else if (oCount >= 2) {
          finalScore = Math.max(calcScore, 75);
          pFactor = `Submitted "Overwhelmed" mood check-ins ${oCount} times recently.`;
          sAction = "Schedule a wellness check-in to discuss stress management.";
        } else if (sCount >= 2) {
          finalScore = Math.max(calcScore, 50);
          pFactor = `Submitted "Stressed" mood check-ins ${sCount} times recently.`;
          sAction = "Send an encouraging message and provide stress-relief resources.";
        }

        setRiskScore(finalScore);
        setPrimaryFactor(pFactor);
        setSuggestedAction(sAction);

        // SYNC TO DB: Update risk_predictions table
        const rLevel = finalScore > 75 ? 'critical' : finalScore > 50 ? 'high_risk' : finalScore > 25 ? 'monitor' : 'safe';
        await supabase.from('risk_predictions').upsert({
          student_id: studentId,
          score: finalScore,
          level: rLevel,
          explanation: pFactor,
          predicted_at: new Date().toISOString()
        }, { onConflict: 'student_id' });

      } catch (err) {
        console.error('Failed to load student profile:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentData();
  }, [studentId]);

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-7xl mx-auto">
        <div className="h-40 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-24 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="text-center py-16 space-y-4">
        <User className="h-12 w-12 mx-auto text-gray-300" />
        <p className="text-gray-500">Student not found. The student may not be in your assigned list.</p>
        <Link href="/dashboard/mentor/students" className="text-emerald-600 hover:underline text-sm">← Back to My Students</Link>
      </div>
    );
  }

  const initials = student.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'S';
  const overwhelmedCount = moodHistory.filter(m => m.mood === 'overwhelmed').length;
  const stressedCount = moodHistory.filter(m => m.mood === 'stressed').length;
  const riskInfo = getRiskInfo(riskScore);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Back navigation */}
      <div className="mb-2">
        <Link href="/dashboard/mentor/students" className="text-sm text-emerald-600 hover:underline dark:text-emerald-400 flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Back to My Students
        </Link>
      </div>

      {/* Header Profile Card */}
      <Card className={`border-t-4 ${riskInfo.color}`}>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6">
            <div className="flex items-center gap-4 border-r pr-8 dark:border-gray-800 min-w-fit">
              <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-2xl dark:bg-emerald-900 dark:text-emerald-300">
                {initials}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{student.name}</h1>
                <p className="text-gray-500 dark:text-gray-400">{student.department || 'General'} • {student.role || 'Student'}</p>
                <div className="flex items-center gap-3 mt-2 text-sm text-gray-600 dark:text-gray-300 flex-wrap">
                  <span className="flex items-center"><Mail className="w-4 h-4 mr-1" />{student.email}</span>
                  <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" />Campus Hostel</span>
                </div>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Explainable AI Risk Assessment</span>
                <Badge variant={riskInfo.variant}>{riskInfo.label} ({riskScore}/100)</Badge>
              </div>
              {riskScore > 25 ? (
                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 text-sm">
                  <p className="font-semibold text-gray-900 dark:text-white flex items-center mb-2">
                    <AlertTriangle className={`w-4 h-4 mr-2 ${riskScore > 75 ? 'text-red-500' : 'text-amber-500'}`} />
                    Reason: {primaryFactor}
                  </p>
                  <div className="bg-white dark:bg-gray-950 p-3 rounded border border-gray-100 dark:border-gray-800 mt-2">
                    <p className="text-emerald-700 dark:text-emerald-400 font-medium text-xs uppercase tracking-wider mb-1">AI Suggested Action</p>
                    <p className="text-gray-700 dark:text-gray-300">{suggestedAction}</p>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg border border-emerald-100 dark:border-emerald-900 text-sm">
                  <p className="text-emerald-700 dark:text-emerald-300">Student appears to be doing well based on academics and recent mood check-ins.</p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 min-w-[140px]">
              <Button className="w-full"><Calendar className="w-4 h-4 mr-2" /> Schedule Mtg</Button>
              <Button variant="outline" className="w-full">Message</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-t-4 border-t-emerald-500">
          <CardContent className="p-4">
            <p className="text-xs text-gray-500 mb-1">Total Check-ins</p>
            <p className="text-2xl font-bold">{moodHistory.length}</p>
            <p className="text-xs text-gray-400 mt-1">Recorded moods</p>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-red-500">
          <CardContent className="p-4">
            <p className="text-xs text-gray-500 mb-1">Overwhelmed</p>
            <p className="text-2xl font-bold text-red-600">{overwhelmedCount}</p>
            <p className="text-xs text-gray-400 mt-1">Last 10 check-ins</p>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-amber-500">
          <CardContent className="p-4">
            <p className="text-xs text-gray-500 mb-1">Stressed</p>
            <p className="text-2xl font-bold text-amber-600">{stressedCount}</p>
            <p className="text-xs text-gray-400 mt-1">Last 10 check-ins</p>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-emerald-500">
          <CardContent className="p-4">
            <p className="text-xs text-gray-500 mb-1">AI Risk Score</p>
            <p className="text-2xl font-bold" style={{ color: riskScore > 75 ? '#dc2626' : riskScore > 50 ? '#d97706' : '#059669' }}>{riskScore}/100</p>
            <p className="text-xs text-gray-400 mt-1">Combined metrics</p>
          </CardContent>
        </Card>
      </div>

      {/* Mood History + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2">
          <WellbeingChart />
        </div>

        {/* Activity Timeline — Real mood check-in history */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Mood Check-in History</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Last {moodHistory.length} check-ins from DB</p>
            </div>
          </div>

          {moodHistory.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Clock className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No mood check-ins recorded yet.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {moodHistory.map((m: any) => {
                const Icon = moodIconMap[m.mood] || Meh;
                const color = moodColorMap[m.mood] || 'text-gray-500';
                const date = new Date(m.created_at);
                return (
                  <div key={m.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                    <div className={`rounded-full p-1.5 bg-white dark:bg-gray-900 shadow-sm`}>
                      <Icon className={`h-4 w-4 ${color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">{m.mood}</p>
                      <p className="text-xs text-gray-400">
                        {date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} at {date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span className={`text-xs font-semibold ${color}`}>{moodScoreMap[m.mood] ?? 40}/100</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
