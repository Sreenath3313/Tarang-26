'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const energyData = [
  { time: '00:00', kwh: 120 },
  { time: '04:00', kwh: 110 },
  { time: '08:00', kwh: 350 },
  { time: '12:00', kwh: 580 },
  { time: '16:00', kwh: 610 },
  { time: '20:00', kwh: 420 },
  { time: '23:59', kwh: 200 },
];

const occupancyData = [
  { building: 'North Hall', occupancy: 95 },
  { building: 'South Hall', occupancy: 82 },
  { building: 'East Wing', occupancy: 60 },
  { building: 'West Wing', occupancy: 45 },
];

export function ResourceOptimizationChart() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Resource Utilization</CardTitle>
        <CardDescription>Campus energy consumption and hostel occupancy trends.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          <div>
            <h4 className="text-sm font-medium mb-4 text-gray-700 dark:text-gray-300">Energy Consumption (kWh) - Last 24h</h4>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={energyData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorKwh" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#1e293b', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="kwh" stroke="#10b981" fillOpacity={1} fill="url(#colorKwh)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium mb-4 text-gray-700 dark:text-gray-300">Hostel Occupancy Map</h4>
            <div className="grid grid-cols-2 gap-4">
              {occupancyData.map((hall) => (
                <div key={hall.building} className="border rounded-lg p-3 dark:border-gray-800">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">{hall.building}</span>
                    <span className={`text-xs font-bold ${hall.occupancy > 90 ? 'text-amber-500' : hall.occupancy < 50 ? 'text-emerald-500' : 'text-emerald-500'}`}>
                      {hall.occupancy}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${hall.occupancy > 90 ? 'bg-amber-500' : hall.occupancy < 50 ? 'bg-emerald-500' : 'bg-emerald-500'}`}
                      style={{ width: `${hall.occupancy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
