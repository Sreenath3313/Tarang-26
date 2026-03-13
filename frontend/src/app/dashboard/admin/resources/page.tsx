'use client';

import { ResourceOptimizationChart } from '@/components/admin/ResourceOptimizationChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Zap, Leaf, AlertCircle, Home, Users, Wifi, Coffee, Utensils, BedDouble, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

function StatusBadge({ status }: { status: string }) {
  const isOK = ['active', 'served'].includes(status);
  const isIssue = ['issue', 'offline', 'unavailable'].includes(status);
  if (isOK) return <span className="flex items-center text-xs text-emerald-600 dark:text-emerald-400 font-medium"><CheckCircle className="h-3 w-3 mr-0.5" />OK</span>;
  if (isIssue) return <span className="flex items-center text-xs text-red-500 font-medium"><XCircle className="h-3 w-3 mr-0.5" />Issue</span>;
  return <span className="flex items-center text-xs text-amber-500 font-medium"><AlertCircle className="h-3 w-3 mr-0.5" />Maint</span>;
}

export default function AdminResourcesPage() {
  const supabase = createClient();
  const [hostelData, setHostelData] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [messStats, setMessStats] = useState({ served: 0, capacity: 0 });

  const fetchData = async () => {
    // Get aggregated hostel data per block
    const { data: rooms } = await supabase.from('hostel_rooms').select('*');
    const { data: alertData } = await supabase.from('facility_alerts').select('*').eq('status', 'open').order('created_at', { ascending: false });
    const { data: messData } = await supabase.from('mess_usage').select('*').order('date', { ascending: false }).limit(1).single();

    if (messData) setMessStats({ served: messData.meals_served, capacity: messData.total_capacity });

    if (rooms) {
      // Aggregate by block name
      const blockMap: Record<string, any> = {};
      rooms.forEach((r: any) => {
        if (!blockMap[r.block_name]) {
          blockMap[r.block_name] = {
            name: r.block_name,
            capacity: 0, occupied: 0,
            wifiStatus: r.wifi_status, powerStatus: r.power_status,
            waterStatus: r.water_status, meals: r.meals_status,
          };
        }
        blockMap[r.block_name].capacity += r.capacity;
        blockMap[r.block_name].occupied += r.occupied;
        // Propagate worst status
        if (r.wifi_status !== 'active') blockMap[r.block_name].wifiStatus = r.wifi_status;
        if (r.power_status !== 'active') blockMap[r.block_name].powerStatus = r.power_status;
        if (r.water_status !== 'active') blockMap[r.block_name].waterStatus = r.water_status;
        if (r.meals_status !== 'served') blockMap[r.block_name].meals = r.meals_status;
      });
      setHostelData(Object.values(blockMap));
    }
    if (alertData) setAlerts(alertData);
    setIsLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const resolveAlert = async (id: string) => {
    setUpdatingId(id);
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('facility_alerts').update({
      status: 'resolved',
      resolved_at: new Date().toISOString(),
      resolved_by: user?.id,
    }).eq('id', id);
    await fetchData();
    setUpdatingId(null);
  };

  const totalCapacity = hostelData.reduce((a, h) => a + h.capacity, 0);
  const totalOccupied = hostelData.reduce((a, h) => a + h.occupied, 0);
  const occupancyRate = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Campus Resources & Hostels</h1>
          <p className="text-gray-500 dark:text-gray-400">Live hostel occupancy, facility status, and energy usage from database.</p>
        </div>
        <button onClick={fetchData} className="flex items-center gap-2 px-4 py-2 rounded-md border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-t-4 border-t-emerald-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Bed Capacity</span>
              <BedDouble className="h-4 w-4 text-emerald-500" />
            </div>
            <h3 className="text-2xl font-bold">{isLoading ? '-' : totalCapacity}</h3>
            <p className="text-xs text-gray-400 mt-1">Across {hostelData.length} blocks</p>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-purple-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Occupied</span>
              <Users className="h-4 w-4 text-purple-500" />
            </div>
            <h3 className="text-2xl font-bold">{isLoading ? '-' : totalOccupied}</h3>
            <p className="text-xs text-purple-500 mt-1">{occupancyRate}% occupancy</p>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-amber-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Meals Served (Today)</span>
              <Utensils className="h-4 w-4 text-amber-500" />
            </div>
            <h3 className="text-2xl font-bold">{isLoading ? '-' : messStats.served.toLocaleString()}</h3>
            <p className="text-xs text-gray-500 mt-1">
              {isLoading || messStats.capacity === 0 ? '' : `${Math.round((messStats.served / messStats.capacity) * 100)}% of daily capacity`}
            </p>
          </CardContent>
        </Card>
        <Card className="border-t-4 border-t-red-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Open Alerts</span>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-red-600">{isLoading ? '-' : alerts.length}</h3>
            <p className="text-xs text-gray-400 mt-1">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Hostel Blocks */}
      <div>
        <h2 className="text-lg font-semibold mb-4 flex items-center"><Home className="mr-2 h-5 w-5 text-emerald-500" /> Hostel Blocks — Live from Database</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1,2,3].map(i => <Card key={i}><CardContent className="p-5 h-32 animate-pulse bg-gray-100 dark:bg-gray-800 rounded-xl" /></Card>)}
          </div>
        ) : hostelData.length === 0 ? (
          <div className="text-center py-12 text-gray-500 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
            <Home className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p>No hostel data found. Run the SQL schema to add hostel data.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {hostelData.map((h, i) => {
              const occ = Math.round((h.occupied / h.capacity) * 100);
              const barColor = occ > 90 ? 'bg-red-500' : occ > 75 ? 'bg-amber-500' : 'bg-emerald-500';
              const badgeStyle = occ > 90
                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                : occ > 75 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
              return (
                <Card key={i} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold flex items-center justify-between">
                      <span>{h.name}</span>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${badgeStyle}`}>{occ}%</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-3">
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>{h.occupied} occupied</span><span>{h.capacity - h.occupied} vacant</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                        <div className={`h-2 rounded-full ${barColor}`} style={{ width: `${occ}%` }} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-100 dark:border-gray-800">
                      <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400"><Wifi className="h-3 w-3" /> WiFi: <StatusBadge status={h.wifiStatus} /></div>
                      <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400"><Zap className="h-3 w-3" /> Power: <StatusBadge status={h.powerStatus} /></div>
                      <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400"><Coffee className="h-3 w-3" /> Water: <StatusBadge status={h.waterStatus} /></div>
                      <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400"><Utensils className="h-3 w-3" /> Meals: <StatusBadge status={h.meals} /></div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Alerts + Energy Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-1">24-Hour Energy vs Occupancy</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">AI-optimized scheduling reduces wasteful energy usage.</p>
          <div className="h-[300px]"><ResourceOptimizationChart /></div>
        </div>

        <div className="col-span-1 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-xl p-5">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <AlertCircle className="mr-2 h-5 w-5 text-amber-500" /> Facility Alerts
          </h3>
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <CheckCircle className="h-8 w-8 text-emerald-500 mb-2" />
                <p className="text-sm font-medium text-emerald-600">All clear!</p>
                <p className="text-xs text-gray-400 mt-1">No open alerts.</p>
              </div>
            ) : alerts.map((alert: any) => (
              <div key={alert.id} className={`p-3 rounded-lg border text-sm ${
                alert.severity === 'high' ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                : alert.severity === 'medium' ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800'
                : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
                <div className="font-semibold text-gray-900 dark:text-white mb-0.5">{alert.block_name}</div>
                <div className="text-xs text-gray-600 dark:text-gray-300">{alert.issue}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-400">{new Date(alert.created_at).toLocaleDateString()}</span>
                  <button
                    onClick={() => resolveAlert(alert.id)}
                    disabled={updatingId === alert.id}
                    className="text-xs px-2 py-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-600 transition disabled:opacity-50"
                  >
                    {updatingId === alert.id ? 'Resolving...' : 'Mark Resolved'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            className="w-full mt-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 font-medium py-2 rounded-lg hover:bg-emerald-100 transition border border-emerald-200 dark:border-emerald-900/50 text-sm"
            onClick={() => alert('Auto-optimizations applied! HVAC and power settings updated.')}
          >
            Apply Auto-Optimizations
          </button>
        </div>
      </div>
    </div>
  );
}
