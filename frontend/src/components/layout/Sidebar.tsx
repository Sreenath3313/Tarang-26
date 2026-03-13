'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Users,
  BarChart2,
  Settings,
  FileText,
  Heart,
  Calendar,
  AlertTriangle,
  Zap,
  Map,
  ShieldAlert,
  Bot,
  LogOut,
  Shield, Home, HelpCircle, Activity, MessageSquare, Bell
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const roleLinks = {
    student: [
      { name: 'Dashboard', href: '/dashboard/student', icon: Home },
      { name: 'My Wellbeing', href: '/dashboard/student/wellbeing', icon: Activity },
      { name: 'Help & Support', href: '/dashboard/student/support', icon: HelpCircle },
    ],
    mentor: [
      { name: 'Dashboard', href: '/dashboard/mentor', icon: Home },
      { name: 'My Students', href: '/dashboard/mentor/students', icon: Users },
      { name: 'Interventions', href: '/dashboard/mentor/interventions', icon: Shield },
    ],
    admin: [
      { name: 'Overview', href: '/dashboard/admin', icon: Home },
      { name: 'Analytics', href: '/dashboard/admin/analytics', icon: BarChart2 },
      { name: 'High Risk Students', href: '/dashboard/admin/high-risk', icon: AlertTriangle },
      { name: 'Resources & Hostels', href: '/dashboard/admin/resources', icon: Zap },
      { name: 'Complaints', href: '/dashboard/admin/complaints', icon: MessageSquare },
      { name: 'Settings', href: '/dashboard/admin/settings', icon: Settings },
    ]
  };

  const currentLinks = roleLinks[role as keyof typeof roleLinks] || roleLinks.student;

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="flex h-screen w-64 flex-col border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <div className="flex h-16 items-center border-b border-gray-200 px-6 dark:border-gray-800">
        <Shield className="mr-2 h-6 w-6 text-emerald-600 dark:text-emerald-500" />
        <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100">
          EduPulse AI
        </span>
      </div>
      
      <div className="flex flex-1 flex-col overflow-y-auto py-4">
        <nav className="flex-1 space-y-1 px-3">
          {currentLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + '/');
            return (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-50"
                )}
              >
                <link.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0",
                    isActive ? "text-emerald-700 dark:text-emerald-400" : "text-gray-400 group-hover:text-gray-500 dark:text-gray-500 dark:group-hover:text-gray-400"
                  )}
                  aria-hidden="true"
                />
                {link.name}
              </Link>
            )
          })}
        </nav>
      </div>
      
      <div className="border-t border-gray-200 p-4 dark:border-gray-800">
        <button onClick={handleSignOut} className="flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-50">
          <LogOut className="mr-3 h-5 w-5 text-gray-400 group-hover:text-gray-500 dark:text-gray-500 dark:group-hover:text-gray-400" />
          Sign out
        </button>
      </div>
    </div>
  );
}
