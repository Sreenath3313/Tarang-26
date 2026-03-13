'use client';

import { MoodCheckIn } from '@/components/student/MoodCheckIn';
import { WellbeingChart } from '@/components/student/WellbeingChart';
import { HelpRequestForm } from '@/components/student/HelpRequestForm';
import { Bot, BookOpen, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export default function StudentDashboard() {
  const supabase = createClient();
  const [userName, setUserName] = useState<string>('Student');

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Try user_metadata first, then public.users table
      if (user.user_metadata?.name) {
        setUserName(user.user_metadata.name.split(' ')[0]);
      } else {
        const { data } = await supabase
          .from('users')
          .select('name')
          .eq('id', user.id)
          .single();
        if (data?.name) setUserName(data.name.split(' ')[0]);
      }
    };
    fetchUser();
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {userName}</h1>
        <p className="text-gray-500 dark:text-gray-400">Here's your personal wellbeing space and academic summary.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2 space-y-6">
          <MoodCheckIn />
          <WellbeingChart />
        </div>
        
        <div className="space-y-6">
          {/* AI Chatbot Widget (Mock) */}
          <Card className="border-t-4 border-t-purple-500">
            <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
              <CardTitle className="flex items-center text-lg">
                <Bot className="mr-2 h-5 w-5 text-purple-500" />
                AI Wellness Coach
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="rounded-xl bg-purple-50 p-4 dark:bg-purple-900/20 text-sm p-4 rounded-tl-none">
                <p className="text-purple-900 dark:text-purple-200">Hi {userName}! I'm your AI Wellness Coach. How can I help you today? You can ask me about study techniques, time management, or anything on your mind.</p>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <button className="text-left text-sm text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 p-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border border-gray-200 dark:border-gray-800" onClick={() => alert("AI Coach: I recommend the Pomodoro technique. Work for 25 minutes, then take a 5-minute break.")}>
                  <BookOpen className="inline mr-2 h-4 w-4" /> Recommend study techniques
                </button>
                <button className="text-left text-sm text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 p-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border border-gray-200 dark:border-gray-800" onClick={() => alert("AI Coach: Try using a digital calendar to block out study times and stick to them strictly.")}>
                  <Clock className="inline mr-2 h-4 w-4" /> How to manage my time better?
                </button>
              </div>
            </CardContent>
          </Card>
          
          <HelpRequestForm />
        </div>
      </div>
    </div>
  );
}
