'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, Clock, AlertCircle, MessageSquare, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

const categoryColors: Record<string, string> = {
  academic: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  hostel: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  mental_health: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
  general: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  food: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  infrastructure: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
};

export default function AdminComplaintsPage() {
  const supabase = createClient();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchComplaints = async () => {
    setIsLoading(true);
    try {
      // Fetch complaints (no join — foreign key relationship may not be configured)  
      const { data: complaintsData, error } = await supabase
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!complaintsData) { setIsLoading(false); return; }

      // Fetch user names for non-anonymous complaints
      const studentIds = complaintsData
        .filter(c => !c.is_anonymous && c.student_id)
        .map(c => c.student_id);

      let usersMap: Record<string, any> = {};
      if (studentIds.length > 0) {
        const { data: usersData } = await supabase
          .from('users')
          .select('id, name, email, department')
          .in('id', studentIds);
        if (usersData) {
          usersData.forEach((u: any) => { usersMap[u.id] = u; });
        }
      }

      // Merge complaint with user info
      const enriched = complaintsData.map((c: any) => ({
        ...c,
        studentUser: c.is_anonymous ? null : (usersMap[c.student_id] || null),
      }));

      setComplaints(enriched);
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchComplaints(); }, []);

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    await supabase.from('complaints').update({
      status,
      resolved_at: status === 'resolved' ? new Date().toISOString() : null,
    }).eq('id', id);
    await fetchComplaints();
    setUpdatingId(null);
  };

  const filtered = filter === 'all' ? complaints : complaints.filter(c => c.status === filter);
  const openCount = complaints.filter(c => c.status === 'open').length;
  const inProgressCount = complaints.filter(c => c.status === 'in_progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'resolved').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Student Complaints</h1>
          <p className="text-gray-500 dark:text-gray-400">View and manage all student requests and complaints in real-time.</p>
        </div>
        <button onClick={fetchComplaints} className="flex items-center gap-2 px-4 py-2 rounded-md border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition mt-4 md:mt-0">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-t-4 border-t-red-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-500">Open</span>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-red-600">{openCount}</h3>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-amber-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-500">In Progress</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <h3 className="text-2xl font-bold text-amber-600">{inProgressCount}</h3>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-emerald-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-500">Resolved</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <h3 className="text-2xl font-bold text-emerald-600">{resolvedCount}</h3>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800 pb-2">
        {['all', 'open', 'in_progress', 'resolved'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-t-md text-sm font-medium transition capitalize ${filter === f ? 'bg-emerald-600 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            {f === 'in_progress' ? 'In Progress' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Complaints List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-24 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">No complaints here</p>
          <p className="text-sm mt-1">All clear in this category!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c: any) => {
            const studentName = c.is_anonymous ? 'Anonymous Student' : (c.studentUser?.name || 'Unknown');
            const dept = c.is_anonymous ? '' : (c.studentUser?.department || '');
            return (
              <div key={c.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 hover:shadow-sm transition">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[c.category] || categoryColors.general}`}>
                        {c.category.replace('_', ' ')}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        c.status === 'open' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                        : c.status === 'in_progress' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400'
                      }`}>
                        {c.status === 'in_progress' ? 'In Progress' : c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{c.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{c.message}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      <span>From: <strong className="text-gray-600 dark:text-gray-300">{studentName}</strong>{dept && ` — ${dept}`}</span>
                      <span>{new Date(c.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 sm:flex-col sm:w-32">
                    {c.status !== 'in_progress' && (
                      <button
                        onClick={() => updateStatus(c.id, 'in_progress')}
                        disabled={updatingId === c.id}
                        className="text-xs px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-md hover:bg-amber-100 transition disabled:opacity-50 whitespace-nowrap"
                      >
                        In Progress
                      </button>
                    )}
                    {c.status !== 'resolved' && (
                      <button
                        onClick={() => updateStatus(c.id, 'resolved')}
                        disabled={updatingId === c.id}
                        className="text-xs px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-md hover:bg-emerald-100 transition disabled:opacity-50 whitespace-nowrap"
                      >
                        ✓ Resolve
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
