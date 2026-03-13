'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';



export interface RiskDistributionChartProps {
  data: any[];
  isLoading: boolean;
}

export function RiskDistributionChart({ data = [], isLoading }: RiskDistributionChartProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Risk Distribution by Department</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          {isLoading ? (
            <div className="flex items-center justify-center h-full text-gray-500">Loading department data...</div>
          ) : !data || data.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">No students found.</div>
          ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
              layout="vertical"
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e5e7eb" />
              <XAxis type="number" axisLine={false} tickLine={false} />
              <YAxis dataKey="department" type="category" width={100} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                cursor={{ fill: 'rgba(0,0,0,0.05)' }}
              />
              <Legend />
              <Bar dataKey="critical" name="Critical Risk" stackId="a" fill="#ef4444" radius={[0, 0, 0, 0]} />
              <Bar dataKey="highRisk" name="High Risk" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
              <Bar dataKey="monitor" name="Monitor" stackId="a" fill="#34d399" radius={[0, 0, 0, 0]} />
              <Bar dataKey="safe" name="Safe" stackId="a" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
