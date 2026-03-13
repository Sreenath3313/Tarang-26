'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Clock, MessageSquare, AlertTriangle, Shield, Calendar } from 'lucide-react';
import { useState } from 'react';

export function StudentTimeline({ events = [] }: { events?: any[] }) {
  const [showForm, setShowForm] = useState(false);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Activity Timeline</CardTitle>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Recent events, alerts, and check-ins</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} variant={showForm ? "outline" : "default"}>
          {showForm ? 'Cancel' : 'Add Intervention'}
        </Button>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto">
        
        {showForm && (
          <div className="mb-8 p-4 border rounded-lg bg-gray-50 dark:bg-gray-900/50 dark:border-gray-800">
            <h4 className="font-semibold mb-3">Log New Intervention</h4>
            <div className="space-y-3">
              <input type="text" placeholder="Title (e.g., Met with student)" className="w-full rounded-md border p-2 text-sm dark:bg-gray-950 dark:border-gray-800" />
              <textarea placeholder="Observation notes..." rows={3} className="w-full rounded-md border p-2 text-sm dark:bg-gray-950 dark:border-gray-800"></textarea>
              <Button size="sm" onClick={() => setShowForm(false)}>Save Record</Button>
            </div>
          </div>
        )}

        <div className="relative border-l border-gray-200 dark:border-gray-800 ml-4 pl-6 space-y-8 py-4">
          {events.length === 0 ? (
            <div className="text-gray-500 text-sm">No activity events recorded yet.</div>
          ) : events.map((event, idx) => {
            const Icon = event.icon || Clock;
            return (
            <div key={idx} className="relative">
              <span className={`absolute -left-10 flex h-8 w-8 items-center justify-center rounded-full ring-8 ring-white dark:ring-gray-950 ${event.bg || 'bg-gray-100'}`}>
                <Icon className={`h-4 w-4 ${event.color || 'text-gray-500'}`} aria-hidden="true" />
              </span>
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-medium text-gray-900 dark:text-gray-100">{event.title}</h3>
                <time className="text-xs text-gray-500 whitespace-nowrap ml-4">{event.date} at {event.time}</time>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{event.description}</p>
            </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
