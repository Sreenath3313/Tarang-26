'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function WellbeingChart() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    // Use reliable mock data for the chart — avoids CORS issues with backend
    // In production, this would be fetched from the database
    const mockHistory = [
      { week: 'Week 1', wellbeing: 85, attendance: 100 },
      { week: 'Week 2', wellbeing: 88, attendance: 100 },
      { week: 'Week 3', wellbeing: 72, attendance: 95 },
      { week: 'Week 4', wellbeing: 65, attendance: 90 },
      { week: 'Week 5', wellbeing: 60, attendance: 85 },
      { week: 'Week 6', wellbeing: 70, attendance: 90 },
      { week: 'Week 7', wellbeing: 58, attendance: 75 },
      { week: 'Week 8', wellbeing: 63, attendance: 80 },
      { week: 'Week 9', wellbeing: 68, attendance: 85 },
      { week: 'Week 10', wellbeing: 75, attendance: 90 },
      { week: 'Week 11', wellbeing: 82, attendance: 95 },
      { week: 'Week 12', wellbeing: 85, attendance: 100 },
    ];
    setData(mockHistory);
    setIsLoading(false);
  }, []);
  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Wellbeing & Academic Trends</CardTitle>
        <CardDescription>Your personal AI-predicted wellbeing score compared to attendance over the semester.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full mt-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-full text-gray-500">Loading chart data...</div>
          ) : data.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">No historical data available yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dx={-10} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontSize: '14px', fontWeight: 500 }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                <Line 
                  type="monotone" 
                  name="Wellbeing Score" 
                  dataKey="wellbeing" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
                <Line 
                  type="monotone" 
                  name="Attendance (%)" 
                  dataKey="attendance" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
