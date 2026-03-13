'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Shield, AlertTriangle, MessageSquare, CheckCircle2, Info } from 'lucide-react';
import { useState } from 'react';

const initialNotifications = [
  { id: 1, type: 'critical', title: 'Critical Risk Threshold Crossed', description: 'Student Mina Hughes has crossed the 80/100 risk threshold. Immediate intervention recommended.', time: '2 mins ago', read: false },
  { id: 2, type: 'help', title: 'New Anonymous Help Request', description: 'A student from the Engineering department has requested support regarding academic stress.', time: '1 hour ago', read: false },
  { id: 3, type: 'intervention', title: 'Intervention Scheduled', description: 'Mentor Dr. Smith has scheduled an academic review session with David Chen.', time: '3 hours ago', read: true },
  { id: 4, type: 'system', title: 'Weekly Analytics Report Ready', description: 'Your campus intelligence report for the week is now available for review.', time: '1 day ago', read: true },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);

  const getIcon = (type: string) => {
    switch (type) {
      case 'critical': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'help': return <MessageSquare className="h-5 w-5 text-emerald-500" />;
      case 'intervention': return <Shield className="h-5 w-5 text-emerald-500" />;
      case 'system': return <Info className="h-5 w-5 text-gray-500" />;
      default: return <Info className="h-5 w-5 text-gray-500" />;
    }
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Notification Center</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage alerts, intervention updates, and system messages.</p>
        </div>
        <Button variant="outline" onClick={markAllAsRead}>
          <CheckCircle2 className="mr-2 h-4 w-4" /> Mark all as read
        </Button>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <div 
            key={notification.id} 
            className={`flex items-start p-4 rounded-xl border transition-colors ${notification.read ? 'bg-white border-gray-100 dark:bg-gray-950 dark:border-gray-800' : 'bg-emerald-50/50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-900/50'}`}
            onClick={() => markAsRead(notification.id)}
          >
            <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg mr-4 ${notification.read ? 'bg-gray-100 dark:bg-gray-800' : 'bg-white dark:bg-gray-900 shadow-sm'}`}>
              {getIcon(notification.type)}
            </div>
            <div className="flex-1 cursor-pointer">
              <div className="flex items-center justify-between mb-1">
                <h4 className={`font-semibold ${notification.read ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-gray-100'}`}>
                  {notification.title}
                </h4>
                <span className="text-xs text-gray-500">{notification.time}</span>
              </div>
              <p className={`text-sm ${notification.read ? 'text-gray-500' : 'text-gray-600 dark:text-gray-300'}`}>
                {notification.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
