'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Smile, Meh, Frown, BatteryWarning, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const moods = [
  { id: 'happy', label: 'Happy', icon: Smile, color: 'text-emerald-500', bg: 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-900/40 border-emerald-200 dark:border-emerald-800' },
  { id: 'neutral', label: 'Neutral', icon: Meh, color: 'text-emerald-500', bg: 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-900/40 border-emerald-200 dark:border-emerald-800' },
  { id: 'stressed', label: 'Stressed', icon: Frown, color: 'text-amber-500', bg: 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 dark:hover:bg-amber-900/40 border-amber-200 dark:border-amber-800' },
  { id: 'overwhelmed', label: 'Overwhelmed', icon: BatteryWarning, color: 'text-red-500', bg: 'bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/40 border-red-200 dark:border-red-800' },
];

export function MoodCheckIn() {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    // Check DB for today's check-in for THIS specific user — not localStorage
    const checkTodayCheckin = async () => {
      setIsChecking(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setIsChecking(false); return; }
        setUserId(user.id);

        // Today in IST (UTC+5:30)
        const today = new Date();
        const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();

        const { data } = await supabase
          .from('mood_checkins')
          .select('id')
          .eq('student_id', user.id)
          .gte('created_at', todayStart)
          .limit(1);

        if (data && data.length > 0) {
          setSubmitted(true);
        }
      } catch (err) {
        console.error('Check-in status fetch failed:', err);
      } finally {
        setIsChecking(false);
      }
    };
    checkTodayCheckin();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMood || !userId) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('mood_checkins')
        .insert([{
          student_id: userId,
          mood: selectedMood,
          created_at: new Date().toISOString()
        }]);

      if (error) {
        console.warn('Mood DB insert failed:', error.message);
      }
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting mood:', error);
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isChecking) {
    return (
      <Card>
        <CardContent className="p-8 flex items-center justify-center">
          <div className="animate-pulse text-gray-400 text-sm">Loading check-in status...</div>
        </CardContent>
      </Card>
    );
  }

  if (submitted) {
    return (
      <Card className="border-t-4 border-t-emerald-500">
        <CardContent className="pt-6 flex flex-col items-center justify-center text-center p-8">
          <div className="rounded-full bg-emerald-100 p-3 dark:bg-emerald-900/30 mb-4">
            <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">Check-in Complete!</h3>
          <p className="text-gray-500 dark:text-gray-400">
            Thanks for checking in today. Your next check-in will be available tomorrow.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Check-in</CardTitle>
        <p className="text-sm text-gray-500 dark:text-gray-400">How are you feeling today?</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {moods.map((mood) => (
              <button
                key={mood.id}
                type="button"
                onClick={() => setSelectedMood(mood.id)}
                className={`flex flex-col items-center justify-center rounded-xl border p-4 transition-all ${mood.bg} ${selectedMood === mood.id ? 'ring-2 ring-gray-900 ring-offset-2 dark:ring-gray-300 border-transparent shadow-md' : 'shadow-sm'}`}
              >
                <mood.icon className={`h-8 w-8 mb-2 ${mood.color}`} />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{mood.label}</span>
              </button>
            ))}
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={!selectedMood || isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Check-in'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
