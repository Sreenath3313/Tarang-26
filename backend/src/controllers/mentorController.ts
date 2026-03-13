import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { AuthRequest } from '../middleware/auth';

// Get students assigned to this mentor
export const getAssignedStudents = async (req: AuthRequest, res: Response): Promise<void> => {
  const mentor_id = req.user.id;

  const { data, error } = await supabase
    .from('mentor_assignments')
    .select(`
      student_id,
      users!mentor_assignments_student_id_fkey (id, name, department, avatar_url),
      risk_predictions (score, level, explanation)
    `)
    .eq('mentor_id', mentor_id);

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.status(200).json(data);
};

// Get a specific student's profile and timeline
export const getStudentTimeline = async (req: AuthRequest, res: Response): Promise<void> => {
  const { studentId } = req.params;

  // We could verify if the student is assigned to this mentor here, 
  // but RLS on Supabase handles this if query is run as the user.
  // Since we use the service role key in backend for simplicity right now, 
  // we should explicitly verify assignment.
  const mentor_id = req.user.id;
  const { data: assignment, error: assignmentError } = await supabase
    .from('mentor_assignments')
    .select('*')
    .eq('mentor_id', mentor_id)
    .eq('student_id', studentId)
    .single();

  if (assignmentError || !assignment) {
    res.status(403).json({ error: 'Student not assigned to you' });
    return;
  }

  // Fetch metrics, moods, predictions, interventions
  const [metrics, moods, predictions, interventions] = await Promise.all([
    supabase.from('student_metrics').select('*').eq('student_id', studentId).order('recorded_at', { ascending: false }),
    supabase.from('mood_checkins').select('*').eq('student_id', studentId).order('created_at', { ascending: false }),
    supabase.from('risk_predictions').select('*').eq('student_id', studentId).order('predicted_at', { ascending: false }),
    supabase.from('interventions').select('*').eq('student_id', studentId).order('created_at', { ascending: false })
  ]);

  res.status(200).json({
    metrics: metrics.data,
    moods: moods.data,
    predictions: predictions.data,
    interventions: interventions.data
  });
};

// Add a new intervention
export const addIntervention = async (req: AuthRequest, res: Response): Promise<void> => {
  const { student_id, title, description, action_items, scheduled_at } = req.body;
  const mentor_id = req.user.id;

  const { data, error } = await supabase
    .from('interventions')
    .insert([{ student_id, mentor_id, title, description, action_items, scheduled_at }])
    .select();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.status(201).json({ message: 'Intervention created', data });
};
