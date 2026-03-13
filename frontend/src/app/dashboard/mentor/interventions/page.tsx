'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ShieldAlert, CheckCircle2, Clock, MessageSquare, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function MentorInterventionsPage() {
  const supabase = createClient();
  const [interventions, setInterventions] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, successful: 0, pending: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [mentorStudents, setMentorStudents] = useState<any[]>([]);
  
  // Form state
  const [formData, setFormData] = useState({
    student_id: '',
    type: 'Counseling Session',
    notes: '',
    status: 'completed',
    risk_level: 'Monitor',
  });

  const fetchInterventions = async () => {
    setIsLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch interventions 
    const { data } = await supabase
      .from('interventions')
      .select('*')
      .eq('mentor_id', user.id)
      .order('created_at', { ascending: false });

    // Fetch mentor's assigned students
    const { data: assignedStudents } = await supabase
      .from('mentor_students')
      .select('student_id')
      .eq('mentor_id', user.id);

    // Collect all unique student IDs to fetch their names manually
    const studentIds = new Set<string>();
    data?.forEach(i => studentIds.add(i.student_id));
    assignedStudents?.forEach(s => studentIds.add(s.student_id));

    let userMap: Record<string, string> = {};
    let mentorStudentsList: any[] = [];

    if (studentIds.size > 0) {
      const { data: usersData } = await supabase
        .from('users')
        .select('id, name')
        .in('id', Array.from(studentIds));
        
      if (usersData) {
        userMap = Object.fromEntries(usersData.map(u => [u.id, u.name]));
        mentorStudentsList = assignedStudents?.map(s => ({ 
          id: s.student_id, 
          name: userMap[s.student_id] 
        })) || [];
      }
    }

    if (data) {
      const enrichedData = data.map(item => ({
        ...item,
        users: { name: userMap[item.student_id] || 'Unknown Student' }
      }));
      setInterventions(enrichedData);
      const total = enrichedData.length;
      const successful = enrichedData.filter(i => i.status === 'completed').length;
      const pending = enrichedData.filter(i => i.status === 'pending').length;
      setStats({ total, successful, pending });
    }

    setMentorStudents(mentorStudentsList);
    if (mentorStudentsList.length > 0) {
      setFormData(prev => ({ ...prev, student_id: mentorStudentsList[0].id }));
    }

    setIsLoading(false);
  };

  useEffect(() => {
    fetchInterventions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    if (!formData.student_id || !formData.notes) return alert('Please fill in required fields');

    const { error } = await supabase.from('interventions').insert({
      mentor_id: user.id,
      student_id: formData.student_id,
      type: formData.type,
      notes: formData.notes,
      status: formData.status,
      risk_level: formData.risk_level
    });

    if (error) {
      alert('Error logging intervention: ' + error.message);
    } else {
      setShowModal(false);
      setFormData({ student_id: mentorStudents[0]?.id || '', type: 'Counseling Session', notes: '', status: 'completed', risk_level: 'Monitor' });
      setIsLoading(true);
      fetchInterventions(); // Refresh list
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">Loading interventions...</div>;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Intervention Log</h1>
          <p className="text-gray-500 dark:text-gray-400">Track and manage your history of student outreach and support sessions.</p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
          <button className="bg-emerald-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-emerald-700 transition shadow-sm" onClick={() => setShowModal(true)}>
            + Log New Intervention
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2 space-y-4">
          {interventions.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-xl border-gray-300 dark:border-gray-700">
              <p className="text-gray-500">No interventions logged yet.</p>
            </div>
          ) : interventions.map((intervention) => (
            <Card key={intervention.id} className="transition-all hover:shadow-md cursor-pointer border border-gray-100 dark:border-gray-800 hover:border-emerald-200 dark:hover:border-emerald-900/50">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`mt-1 h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                      intervention.status === 'completed' 
                        ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                        : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}>
                      {intervention.status === 'completed' ? <CheckCircle2 className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Link href={`/dashboard/mentor/student/${intervention.student_id}`} className="font-semibold text-lg hover:underline text-gray-900 dark:text-white">
                          {intervention.users?.name || 'Unknown Student'}
                        </Link>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                          intervention.risk_level === 'Critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                          intervention.risk_level === 'High Risk' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                          'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}>
                          {intervention.risk_level}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-3">
                        <span className="flex items-center"><MessageSquare className="mr-1 h-3.5 w-3.5" /> {intervention.type}</span>
                        <span>•</span>
                        <span>{new Date(intervention.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-md border border-gray-100 dark:border-gray-800">
                        {intervention.notes}
                      </p>
                    </div>
                  </div>
                  <div>
                    <span className={`capitalize text-xs font-medium px-2 py-1 rounded-md ${
                      intervention.status === 'completed' 
                        ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20'
                        : 'text-amber-700 bg-amber-50 dark:text-amber-400 dark:bg-amber-900/20'
                    }`}>
                      {intervention.status}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="col-span-1 space-y-6">
          <Card className="border-t-4 border-t-amber-500">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-lg">
                <AlertTriangle className="mr-2 h-5 w-5 text-amber-500" />
                Action Required
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3 flex-col border-b border-gray-100 dark:border-gray-800 pb-3">
                  <p className="text-sm text-gray-800 dark:text-gray-200">Review intervention stats and pending follow-ups regularly.</p>
                </div>
              </div>
            </CardContent>
          </Card>

           <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Intervention Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                <li className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
                  <span className="text-gray-500 dark:text-gray-400">Total</span>
                  <span className="font-bold">{stats.total}</span>
                </li>
                <li className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
                  <span className="text-gray-500 dark:text-gray-400">Successful</span>
                  <span className="font-bold text-emerald-600">
                    {stats.successful} {stats.total > 0 ? `(${Math.round((stats.successful/stats.total)*100)}%)` : ''}
                  </span>
                </li>
                <li className="flex justify-between items-center">
                  <span className="text-gray-500 dark:text-gray-400">Pending Follow-up</span>
                  <span className="font-bold text-amber-600">{stats.pending}</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6 shadow-xl border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold mb-4">Log New Intervention</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Student</label>
                <select 
                  className="w-full rounded-md border p-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                  value={formData.student_id}
                  onChange={(e) => setFormData({...formData, student_id: e.target.value})}
                  required
                >
                  <option value="" disabled>
                    {mentorStudents.length === 0 ? "No assigned students" : "Select Student"}
                  </option>
                  {mentorStudents.map(s => (
                    <option key={s.id} value={s.id}>{s.name || 'Unknown'}</option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select 
                    className="w-full rounded-md border p-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                  >
                    <option>Counseling Session</option>
                    <option>Academic Advising</option>
                    <option>Wellness Check</option>
                    <option>Parent Meeting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select 
                    className="w-full rounded-md border p-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Assessed Risk Level</label>
                <select 
                  className="w-full rounded-md border p-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                  value={formData.risk_level}
                  onChange={(e) => setFormData({...formData, risk_level: e.target.value})}
                >
                  <option>Safe</option>
                  <option>Monitor</option>
                  <option>High Risk</option>
                  <option>Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Notes / Action Plan</label>
                <textarea 
                  className="w-full rounded-md border p-2 text-sm dark:bg-gray-950 dark:border-gray-800"
                  rows={3}
                  placeholder="Summarize the discussion and outcomes..."
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  required
                />
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button type="button" className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" disabled={mentorStudents.length === 0} className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md disabled:opacity-50">
                  Save Intervention
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
