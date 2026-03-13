'use client';

import { RiskTable, StudentData } from '@/components/mentor/RiskTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Search, Filter, Download, UserPlus, X, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function MentorStudentsPage() {
  const [students, setStudents] = useState<StudentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [notes, setNotes] = useState('');
  const [addSuccess, setAddSuccess] = useState(false);
  const [currentMentorId, setCurrentMentorId] = useState<string | null>(null);
  const supabase = createClient();

  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setCurrentMentorId(user.id);

      // Get mentor's assigned students via mentor_students table
      const { data: assignments } = await supabase
        .from('mentor_students')
        .select('student_id, notes')
        .eq('mentor_id', user.id);

      let studentsToShow: any[] = [];

      if (assignments && assignments.length > 0) {
        const ids = assignments.map((a: any) => a.student_id);
        const { data: sData } = await supabase
          .from('users')
          .select('id, name, email, department')
          .in('id', ids);

        if (sData) studentsToShow = sData;
      }
      // NO FALLBACK — mentor only sees explicitly assigned students

      // Get mood check-ins to compute real risk score
      const moodScoreMap: Record<string, number> = {
        happy: 10,
        neutral: 30,
        stressed: 65,
        overwhelmed: 85,
      };

      const mappedStudents: StudentData[] = await Promise.all(
        studentsToShow.map(async (s: any) => {
          // Get latest mood check-in for this student
          const { data: latestMood } = await supabase
            .from('mood_checkins')
            .select('mood, created_at')
            .eq('student_id', s.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

          // Get academic records
          const { data: academics } = await supabase
            .from('academic_records')
            .select('attendance_percentage, backlogs')
            .eq('student_id', s.id)
            .single();

          let baseScore = latestMood ? (moodScoreMap[latestMood.mood] || 40) : 40;
          
          const hasHighBacklogs = academics && academics.backlogs > 3;
          const hasLowAttendance = academics && academics.attendance_percentage < 75;

          // Apply Academic Risk Rules (Rule: If >3 backlogs AND low attendance => High Risk)
          if (hasHighBacklogs && hasLowAttendance) {
            baseScore = Math.max(baseScore, 85); // Critical academic risk overrides mood if lower
          } else if (hasHighBacklogs || hasLowAttendance) {
            baseScore = Math.max(baseScore, 65); // Moderate academic risk
          }

          let riskLevel = 'monitor';
          if (baseScore > 75) riskLevel = 'critical';
          else if (baseScore > 50) riskLevel = 'high_risk';
          else if (baseScore > 25) riskLevel = 'monitor';
          else riskLevel = 'safe';

          const lastActive = latestMood
            ? new Date(latestMood.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
            : 'No check-in yet';

          return { ...s, riskScore: baseScore, riskLevel, lastActive, trending: baseScore > 50 ? 'up' : 'down', backlogs: academics?.backlogs || 0 };
        })
      );

      setStudents(mappedStudents);
    } catch (err) {
      console.error('Failed to fetch students', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const openAddModal = async () => {
    // Load all students for the dropdown
    const { data } = await supabase.from('users').select('id, name, email, department').eq('role', 'student');
    if (data) setAllStudents(data);
    setShowAddModal(true);
    setAddSuccess(false);
  };

  const handleAddStudent = async () => {
    if (!selectedStudentId || !currentMentorId) return;
    
    const { error } = await supabase.from('mentor_students').upsert({
      mentor_id: currentMentorId,
      student_id: selectedStudentId,
      notes: notes.trim() || null,
    }, { onConflict: 'mentor_id,student_id' });

    if (!error) {
      setAddSuccess(true);
      setSelectedStudentId('');
      setNotes('');
      fetchStudents(); // refresh list
    } else {
      alert(`Error assigning student: ${error.message}`);
      console.error(error);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">My Students Directory</h1>
          <p className="text-gray-500 dark:text-gray-400">Risk scores are calculated from real mood check-in data.</p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
          <button
            onClick={openAddModal}
            className="flex items-center bg-emerald-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-emerald-700 transition shadow-sm"
          >
            <UserPlus className="mr-2 h-4 w-4" /> Add Student
          </button>
          <button className="flex items-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition shadow-sm">
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Assign a Student to You</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {addSuccess && (
              <div className="flex items-center gap-2 mb-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-lg text-sm">
                <Check className="h-4 w-4" /> Student added to your caseload!
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Student</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-700 py-2 px-3 text-sm bg-white dark:bg-gray-800 dark:text-white"
                >
                  <option value="">— Choose a student —</option>
                  {allStudents.map(s => (
                    <option key={s.id} value={s.id}>{s.name} — {s.department || 'No dept'}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes (optional)</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any initial notes about this student..."
                  className="w-full rounded-md border border-gray-300 dark:border-gray-700 py-2 px-3 text-sm bg-white dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleAddStudent}
                  disabled={!selectedStudentId}
                  className="flex-1 bg-emerald-600 text-white py-2 rounded-md text-sm font-medium hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  <UserPlus className="inline mr-2 h-4 w-4" /> Assign Student
                </button>
                <button onClick={() => setShowAddModal(false)} className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-md text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <RiskTable students={students} isLoading={isLoading} />
    </div>
  );
}
