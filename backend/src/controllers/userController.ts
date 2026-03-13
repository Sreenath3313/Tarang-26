import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

// Fetch all students for the mentor dashboard
export const getStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    // In a real app with proper schema, we would filter by assigned mentor ID.
    // For this prototype, we'll fetch all students.
    const { data: students, error } = await supabase
      .from('users')
      .select('id, name, email')
      .eq('role', 'student');

    if (error) {
      throw error;
    }

    // Attach mock risk scores since we don't have historical check-in data yet 
    // to dynamically calculate it via the AI model for every user on the fly.
    const studentsWithMockRisk = (students || []).map((student: any, index: number) => {
      // Create some varied data based on their index
      const riskScores = [85, 62, 35, 12, 42, 78];
      const riskScore = riskScores[index % riskScores.length] || 0;
      
      let riskLevel = 'safe';
      if (riskScore > 75) riskLevel = 'critical';
      else if (riskScore > 50) riskLevel = 'high_risk';
      else if (riskScore > 30) riskLevel = 'monitor';

      const departments = ['Computer Science', 'Mathematics', 'Engineering', 'Biology', 'Physics'];

      return {
        ...student,
        department: departments[index % departments.length],
        riskScore,
        riskLevel,
        lastActive: `${(index % 5) + 1} hours ago`,
        trending: index % 2 === 0 ? 'up' : 'down'
      };
    });

    res.status(200).json(studentsWithMockRisk);
  } catch (error: any) {
    console.error('Error fetching students:', error.message);
    res.status(500).json({ error: error.message || 'Failed to fetch students' });
  }
};
