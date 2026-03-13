'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Search, Filter, AlertTriangle, Eye, ArrowUpDown } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export interface StudentData {
  id: string;
  name: string;
  department: string;
  riskScore: number;
  riskLevel: string;
  lastActive: string;
  trending: string;
  backlogs: number;
}

const riskBadges: Record<string, { label: string, variant: 'destructive' | 'warning' | 'secondary' | 'success' }> = {
  critical: { label: 'Critical', variant: 'destructive' },
  high_risk: { label: 'High Risk', variant: 'warning' },
  monitor: { label: 'Monitor', variant: 'secondary' },
  safe: { label: 'Safe', variant: 'success' },
};

export interface RiskTableProps {
  students: StudentData[];
  isLoading: boolean;
}

export function RiskTable({ students, isLoading }: RiskTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterLevel === 'all' || student.riskLevel === filterLevel;
    return matchesSearch && matchesFilter;
  }).sort((a, b) => b.riskScore - a.riskScore); // Descending risk score

  return (
    <Card className="col-span-full">
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <CardTitle>Assigned Students</CardTitle>
            <CardDescription>AI-generated risk assessments for your assigned students.</CardDescription>
          </div>
          <div className="flex space-x-2 mt-4 sm:mt-0">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search students..."
                className="pl-9 pr-4 py-2 border rounded-md text-sm bg-white dark:bg-gray-950 dark:border-gray-800"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select 
              className="border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-950 dark:border-gray-800"
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
            >
              <option value="all">All Risks</option>
              <option value="critical">Critical</option>
              <option value="high_risk">High Risk</option>
              <option value="monitor">Monitor</option>
              <option value="safe">Safe</option>
            </select>
            <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-900 border-y border-gray-200 dark:border-gray-800">
              <tr>
                <th className="px-6 py-3 font-medium">Student Name</th>
                <th className="px-6 py-3 font-medium">Department</th>
                <th className="px-6 py-3 font-medium cursor-pointer flex items-center">Risk Score <ArrowUpDown className="ml-1 h-3 w-3" /></th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Backlogs</th>
                <th className="px-6 py-3 font-medium">Last Active</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800 bg-white dark:bg-gray-950">
              {isLoading ? (
                <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-500">Loading your students...</td></tr>
              ) : filteredStudents.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-500">No students match your criteria.</td></tr>
              ) : filteredStudents.map((student) => {
                const badge = riskBadges[student.riskLevel];
                return (
                  <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white flex items-center">
                      <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mr-3 font-bold text-xs dark:bg-emerald-900 dark:text-emerald-300">
                        {student.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      {student.name}
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{student.department}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <span className="font-medium mr-2">{student.riskScore}</span>
                        {student.trending === 'up' ? 
                          <AlertTriangle className={`h-4 w-4 ${student.riskScore > 50 ? 'text-red-500' : 'text-amber-500'}`} /> : 
                          <span className="text-emerald-500">↘</span>}
                      </div>
                      <div className="w-24 h-1.5 bg-gray-200 rounded-full mt-1 dark:bg-gray-800">
                        <div 
                          className={`h-1.5 rounded-full ${student.riskScore > 75 ? 'bg-red-500' : student.riskScore > 50 ? 'bg-amber-500' : student.riskScore > 30 ? 'bg-emerald-400' : 'bg-emerald-500'}`}
                          style={{ width: `${student.riskScore}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`font-bold ${student.backlogs > 3 ? 'text-red-500' : student.backlogs > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>{student.backlogs}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{student.lastActive}</td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/dashboard/mentor/student/${student.id}`}>
                        <Button variant="ghost" size="sm" className="h-8">
                          <Eye className="mr-2 h-4 w-4" /> View Profile
                        </Button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
