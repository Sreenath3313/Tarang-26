'use client';

import { WellbeingChart } from '@/components/student/WellbeingChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Activity, Brain, TrendingUp, TrendingDown, SmilePlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const moodScoreMap: Record<string, number> = {
  happy: 10, neutral: 30, stressed: 65, overwhelmed: 85,
};

export default function WellbeingPage() {
  const supabase = createClient();
  const [moodHistory, setMoodHistory] = useState<any[]>([]);
  const [avgScore, setAvgScore] = useState<number | null>(null);
  const [latestMood, setLatestMood] = useState<string>('neutral');
  const [trend, setTrend] = useState<'up' | 'down' | 'stable'>('stable');
  const [isLoading, setIsLoading] = useState(true);
  const [aiRecommendation, setAiRecommendation] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setIsLoading(false); return; }

      const { data: moods } = await supabase
        .from('mood_checkins')
        .select('mood, created_at')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (moods && moods.length > 0) {
        setMoodHistory(moods);
        const scores = moods.map(m => moodScoreMap[m.mood] ?? 40);
        const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        setAvgScore(100 - avg); // Invert: high score = bad, show as wellness score
        setLatestMood(moods[0].mood);

        // Trend: compare first half vs second half
        const half = Math.floor(scores.length / 2);
        const recentAvg = scores.slice(0, half).reduce((a, b) => a + b, 0) / half;
        const olderAvg = scores.slice(half).reduce((a, b) => a + b, 0) / half;
        setTrend(recentAvg > olderAvg + 5 ? 'down' : recentAvg < olderAvg - 5 ? 'up' : 'stable');

        // AI recommendation based on latest mood
        const recs: Record<string, string> = {
          happy: 'Great to see you in good spirits! Keep up the momentum and consider helping peers who may be struggling.',
          neutral: 'You seem balanced. This is a good time to tackle challenging academic tasks while you have steady focus.',
          stressed: 'You\'ve been experiencing stress. Try the 4-7-8 breathing technique and break tasks into smaller chunks.',
          overwhelmed: 'You\'ve reported feeling overwhelmed recently. Please speak to your mentor or counselor — you don\'t have to handle this alone.',
        };
        setAiRecommendation(recs[moods[0].mood] || recs.neutral);
      } else {
        setAiRecommendation('Complete your first daily mood check-in to get personalized AI wellness recommendations.');
      }
      setIsLoading(false);
    };
    fetchData();
  }, []);

  const wellnessLabel = avgScore === null ? 'No data yet'
    : avgScore >= 80 ? 'Excellent'
    : avgScore >= 60 ? 'Good'
    : avgScore >= 40 ? 'Moderate'
    : 'Needs Attention';

  const wellnessColor = avgScore === null ? 'text-gray-500'
    : avgScore >= 80 ? 'text-emerald-600 dark:text-emerald-500'
    : avgScore >= 60 ? 'text-emerald-600 dark:text-emerald-500'
    : avgScore >= 40 ? 'text-amber-600 dark:text-amber-500'
    : 'text-red-600 dark:text-red-500';

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">My Wellbeing Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400">Detailed insights based on your real mood check-in data.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-t-4 border-t-emerald-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center justify-between">
              Wellness Score <Activity className="h-4 w-4 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            ) : (
              <>
                <div className={`text-3xl font-bold ${wellnessColor}`}>{avgScore !== null ? `${avgScore}/100` : '—'}</div>
                <p className={`text-xs mt-2 flex items-center ${wellnessColor}`}>
                  {trend === 'up' && <TrendingUp className="h-3 w-3 mr-1" />}
                  {trend === 'down' && <TrendingDown className="h-3 w-3 mr-1" />}
                  {wellnessLabel} — {moodHistory.length} check-ins recorded
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-emerald-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center justify-between">
              Latest Mood <Brain className="h-4 w-4 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-8 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            ) : moodHistory.length > 0 ? (
              <>
                <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-500 capitalize">{latestMood}</div>
                <p className="text-xs text-emerald-600 mt-2">
                  {new Date(moodHistory[0].created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </p>
              </>
            ) : (
              <div className="text-2xl font-bold text-gray-400">No data</div>
            )}
          </CardContent>
        </Card>

        <Card className="border-t-4 border-t-purple-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center justify-between">
              AI Recommendation <SmilePlus className="h-4 w-4 text-purple-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4" />
              </div>
            ) : (
              <p className="text-sm text-gray-700 dark:text-gray-300">{aiRecommendation}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Wellbeing Trend</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Your AI-calculated wellbeing score mapped against class attendance.</p>
        </div>
        <WellbeingChart />
      </div>
    </div>
  );
}
