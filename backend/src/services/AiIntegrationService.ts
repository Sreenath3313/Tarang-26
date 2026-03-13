import axios from 'axios';
import { supabase } from '../config/supabase';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001';

export const requestRiskPrediction = async (studentId: string) => {
  // 1. Fetch student current metrics
  const { data: metrics, error: metricsError } = await supabase
    .from('student_metrics')
    .select('*')
    .eq('student_id', studentId)
    .order('recorded_at', { ascending: false })
    .limit(1)
    .single();

  if (metricsError || !metrics) {
    throw new Error('No metrics found for student');
  }

  // 2. Fetch recent mood
  const { data: moodData } = await supabase
    .from('mood_checkins')
    .select('mood')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  // Simple mapping of mood to a numerical value for the model
  const moodScore = moodData ? 
    { 'happy': 1, 'neutral': 2, 'stressed': 3, 'overwhelmed': 4 }[moodData.mood as string] || 2 
    : 2;

  // 3. Send data to Python AI service
  const features = {
    attendance_rate: metrics.attendance_rate,
    gpa: metrics.gpa,
    engagement_score: metrics.engagement_score,
    isolation_score: metrics.isolation_score,
    recent_mood: moodScore
  };

  const aiResponse = await axios.post(`${AI_SERVICE_URL}/predict`, features);

  const { risk_score, risk_level, explanation } = aiResponse.data;

  // 4. Store prediction in DB
  const { data: predictionRow, error: predictionError } = await supabase
    .from('risk_predictions')
    .insert([{
      student_id: studentId,
      score: risk_score,
      level: risk_level,
      explanation: explanation
    }])
    .select()
    .single();

  if (predictionError) {
    throw new Error('Failed to save prediction: ' + predictionError.message);
  }

  return predictionRow;
};
