'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const categories = [
  { value: 'general', label: 'General' },
  { value: 'academic', label: 'Academic' },
  { value: 'hostel', label: 'Hostel / Accommodation' },
  { value: 'mental_health', label: 'Mental Health' },
  { value: 'food', label: 'Food / Cafeteria' },
  { value: 'infrastructure', label: 'Infrastructure' },
];

export function HelpRequestForm() {
  const supabase = createClient();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('general');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !title.trim()) return;

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setErrorMsg('You must be logged in to submit.'); setIsSubmitting(false); return; }

      const { error } = await supabase.from('complaints').insert([{
        student_id: user.id,
        title: title.trim(),
        message: message.trim(),
        category,
        is_anonymous: isAnonymous,
        status: 'open',
      }]);

      if (error) throw error;
      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card className="border-t-4 border-t-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/10">
        <CardContent className="pt-6 flex flex-col items-center justify-center text-center p-6">
          <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Request Submitted!</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Your request has been saved. A mentor or counselor will follow up shortly.</p>
          <Button variant="outline" className="mt-6" onClick={() => { setSubmitted(false); setTitle(''); setMessage(''); }}>
            Submit Another Request
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Raise a Complaint / Request Support</CardTitle>
        <CardDescription>Your request is saved securely. Choose anonymous to hide your name from mentors.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border border-gray-300 dark:border-gray-700 py-2 px-3 text-sm bg-white dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
            >
              {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject / Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief description of your issue"
              className="w-full rounded-md border border-gray-300 dark:border-gray-700 py-2 px-3 text-sm bg-white dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Details</label>
            <textarea
              rows={4}
              className="w-full rounded-md border border-gray-300 dark:border-gray-700 py-2 px-3 text-sm bg-white dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              placeholder="Describe what's happening in detail..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 text-sm text-red-500 bg-red-50 dark:bg-red-900/10 p-3 rounded-md">
              <AlertCircle className="h-4 w-4 flex-shrink-0" /> {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-600 dark:border-gray-700"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              Submit anonymously
            </label>
            <Button type="submit" disabled={!message.trim() || !title.trim() || isSubmitting}>
              <Send className="mr-2 h-4 w-4" />
              {isSubmitting ? 'Sending...' : 'Send Request'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
