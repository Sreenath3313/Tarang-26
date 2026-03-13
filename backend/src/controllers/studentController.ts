import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { AuthRequest } from '../middleware/auth';

export const submitMood = async (req: AuthRequest, res: Response): Promise<void> => {
  const { mood, notes } = req.body;
  const student_id = req.user.id;

  // For the hackathon, we simulate saving to DB, in reality we'd do:
  // const { data, error } = await supabase.from('mood_checkins').insert([{ student_id, mood, notes }]);
  
  // We'll log it to show it reached the backend
  console.log(`[DB Mock] Saved mood '${mood}' for student ${student_id}`);

  res.status(201).json({ message: 'Mood recorded successfully', data: { mood } });
};

export const submitHelpRequest = async (req: AuthRequest, res: Response): Promise<void> => {
  const { message, isAnonymous } = req.body;
  const student_id = req.user.id;

  const { data, error } = await supabase
    .from('help_requests')
    .insert([{ student_id, message, is_anonymous: isAnonymous }]);

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.status(201).json({ message: 'Help request submitted', data });
};

export const getHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  const student_id = req.user.id;
  
  // MOCK HISTORICAL DATA - In a real app this would query the 'daily_checkins' and attendance tables.
  const historicalData = [
    { week: 'Week 1', wellbeing: 85, attendance: 100 },
    { week: 'Week 2', wellbeing: 88, attendance: 100 },
    { week: 'Week 3', wellbeing: Math.floor(Math.random() * 20) + 70, attendance: 95 },
    { week: 'Week 4', wellbeing: Math.floor(Math.random() * 30) + 60, attendance: 90 },
    { week: 'Week 5', wellbeing: 65, attendance: 85 },
    { week: 'Week 6', wellbeing: 70, attendance: 90 },
    { week: 'Week 7', wellbeing: Math.floor(Math.random() * 30) + 50, attendance: 75 },
    { week: 'Week 8', wellbeing: 60, attendance: 80 },
    { week: 'Week 9', wellbeing: 68, attendance: 85 },
    { week: 'Week 10', wellbeing: 75, attendance: 90 },
    { week: 'Week 11', wellbeing: Math.floor(Math.random() * 20) + 80, attendance: 95 },
    { week: 'Week 12', wellbeing: 85, attendance: 100 },
  ];

  res.status(200).json(historicalData);
};
