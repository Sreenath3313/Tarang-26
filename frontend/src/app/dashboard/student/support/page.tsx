'use client';

import { useState, useEffect } from 'react';
import { HelpRequestForm } from '@/components/student/HelpRequestForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Bot, Link as LinkIcon, Phone } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function SupportPage() {
  const supabase = createClient();
  const [userName, setUserName] = useState<string>('Student');
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hi Student! Based on your recent check-in, you seem a bit stressed. Would you like some tips on managing academic pressure?' },
    { sender: 'user', text: 'Yes, I have three assignments due this Friday.' },
    { sender: 'ai', text: "I recommend the Pomodoro technique. Work for 25 minutes, then take a 5-minute break. I've also linked a resource below on prioritization. Remember, it's okay to ask your professors for an extension if you're feeling overwhelmed." }
  ]);
  const [input, setInput] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && user.user_metadata?.name) {
        const firstName = user.user_metadata.name.split(' ')[0];
        setUserName(firstName);
        setMessages([
          { sender: 'ai', text: `Hi ${firstName}! Based on your recent check-in, you seem a bit stressed. Would you like some tips on managing academic pressure?` },
          { sender: 'user', text: 'Yes, I have three assignments due this Friday.' },
          { sender: 'ai', text: "I recommend the Pomodoro technique. Work for 25 minutes, then take a 5-minute break. I've also linked a resource below on prioritization. Remember, it's okay to ask your professors for an extension if you're feeling overwhelmed." }
        ]);
      }
    };
    fetchUser();
  }, [supabase.auth]);

  const getAIResponse = (userMessage: string): string => {
    const msg = userMessage.toLowerCase();
    if (msg.includes('stress') || msg.includes('anxious') || msg.includes('anxiety') || msg.includes('overwhelm')) {
      return "I understand you're feeling stressed. Take a deep breath. Try the 4-7-8 technique: inhale for 4 seconds, hold for 7, exhale for 8. Small steps help — break tasks into 15-minute chunks. Would you like help prioritizing what to do first?";
    } else if (msg.includes('sleep') || msg.includes('tired') || msg.includes('exhausted')) {
      return "Sleep is crucial for performance. Aim for 7-8 hours. Avoid screens 30 minutes before bed, keep a consistent sleep schedule, and try a short 20-minute nap if needed during the day. Your wellbeing matters more than any assignment!";
    } else if (msg.includes('assignment') || msg.includes('deadline') || msg.includes('due')) {
      return "Facing deadlines can feel daunting. Try the Pomodoro technique: 25 minutes of focused work, 5-minute break, repeat. Make a priority list — tackle the most urgent first. Remember, it's okay to ask your professor for a short extension if you're genuinely stuck.";
    } else if (msg.includes('lonely') || msg.includes('alone') || msg.includes('friend')) {
      return "Feeling lonely is more common than you think, especially during exam season. Consider joining a study group, a campus club, or even just visiting a common area. Your campus counseling center also has group sessions where you can meet others.";
    } else if (msg.includes('food') || msg.includes('eat') || msg.includes('hungry') || msg.includes('meal')) {
      return "Proper nutrition fuels your brain! Don't skip meals, especially breakfast. Quick healthy options: nuts, yogurt, bananas, and whole grain snacks keep energy levels stable. The campus cafeteria timings are usually flexible — check if there's a late-night option available.";
    } else if (msg.includes('help') || msg.includes('support') || msg.includes('talk')) {
      return "I'm here for you! You can also reach out to the campus counseling center for confidential support. If this is urgent, please contact Campus Security at 555-0199. Would you like tips on a specific area — sleep, stress, time management, or socialising?";
    } else if (msg.includes('study') || msg.includes('exam') || msg.includes('test') || msg.includes('grade')) {
      return "For effective studying: use active recall (quiz yourself), spaced repetition (revisit material after 1, 3, 7 days), and teach the concept to someone. Avoid passive re-reading. Find your peak hours — some people focus best in the morning, others at night.";
    } else if (msg.includes('thank') || msg.includes('thanks') || msg.includes('great')) {
      return `You're welcome, ${userName}! Remember, small progress every day adds up. I'm always here if you need to talk. Take care of yourself! 💙`;
    } else if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return `Hello ${userName}! I'm your AI Wellness Coach. How are you feeling today? I can help with stress management, study tips, sleep advice, or just a friendly conversation.`;
    } else {
      return `That's a thoughtful point, ${userName}. Remember that your wellbeing is the foundation for everything else. If you're feeling stuck or overwhelmed, please don't hesitate to reach out to the campus counseling center. Is there a specific area I can help you with — stress, sleep, study habits, or something else?`;
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;
    
    const userText = input.trim();
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setInput('');
    
    // Simulate small delay for natural feel
    setTimeout(() => {
      const aiReply = getAIResponse(userText);
      setMessages(prev => [...prev, { sender: 'ai', text: aiReply }]);
    }, 600);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Help & Support</h1>
        <p className="text-gray-500 dark:text-gray-400">Access resources, speak to your AI wellness coach, or request human intervention.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <HelpRequestForm />
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Phone className="mr-2 h-5 w-5 text-gray-500" />
                Emergency Contacts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900/30">
                <div>
                  <h4 className="font-semibold text-red-800 dark:text-red-400">Campus Security</h4>
                  <p className="text-sm text-red-600 dark:text-red-500">24/7 immediate assistance</p>
                </div>
                <span className="font-bold text-red-700 dark:text-red-400">555-0199</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-emerald-50 dark:bg-emerald-900/10 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                <div>
                  <h4 className="font-semibold text-emerald-800 dark:text-emerald-400">Counseling Center</h4>
                  <p className="text-sm text-emerald-600 dark:text-emerald-500">Mon-Fri, 9am - 5pm</p>
                </div>
                <span className="font-bold text-emerald-700 dark:text-emerald-400">555-0188</span>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="space-y-6">
          {/* Expanded AI Chatbot */}
          <Card className="border-t-4 border-t-purple-500 h-[600px] flex flex-col">
            <CardHeader className="pb-4 border-b border-gray-100 dark:border-gray-800">
              <CardTitle className="flex items-center text-xl">
                <Bot className="mr-2 h-6 w-6 text-purple-500" />
                AI Wellness Coach Chat
              </CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Available 24/7 for support and guidance.</p>
            </CardHeader>
            <CardContent className="pt-4 flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 space-y-4 mb-4 overflow-y-auto pr-2 pb-2 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`px-4 py-2 max-w-[80%] text-sm ${
                      msg.sender === 'user' 
                        ? 'bg-purple-600 text-white rounded-2xl rounded-tr-sm' 
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-2xl rounded-tl-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              
              <form onSubmit={handleSendMessage} className="mt-auto relative pt-2 border-t border-gray-100 dark:border-gray-800">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..." 
                  className="w-full rounded-full border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 pr-12 text-gray-900 dark:text-white"
                />
                <button 
                  type="submit"
                  disabled={!input.trim()}
                  className="absolute right-2 top-[14px] p-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 transform -rotate-90">
                    <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
                  </svg>
                </button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
