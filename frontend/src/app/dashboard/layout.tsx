'use client';

import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { ReactNode, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [userName, setUserName] = useState<string>('Loading...');

  let role: 'student' | 'mentor' | 'admin' = 'student';
  if (pathname.includes('/mentor')) role = 'mentor';
  else if (pathname.includes('/admin')) role = 'admin';

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      if (user.user_metadata?.name) {
        setUserName(user.user_metadata.name);
      } else {
        // SQL-inserted users won't have user_metadata, check the DB
        const { data: userData } = await supabase
          .from('users')
          .select('name')
          .eq('id', user.id)
          .single();
        if (userData?.name) setUserName(userData.name);
        else setUserName(user.email || 'User');
      }
    };
    fetchUser();
  }, [supabase.auth, supabase, router]);

  const titles = {
    student: 'Dashboard',
    mentor: 'Mentor Portal',
    admin: 'Campus Intelligence'
  };
  
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden text-gray-900 dark:text-gray-100">
      <Sidebar role={role} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header 
          title={titles[role]} 
          userName={userName} 
          role={role} 
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
