import { Request, Response } from 'express';
import { supabase } from '../config/supabase';
import { AuthRequest } from '../middleware/auth';

// Fetch aggregated campus analytics
export const getCampusAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Fetch all student users using the secure config client
    const { data: students, error } = await supabase
      .from('users')
      .select('id, department')
      .eq('role', 'student');

    if (error) throw error;

    const totalEnrollment = students?.length || 0;
    
    // Simulate real risk distribution among departments
    type DeptRisk = { department: string; critical: number; highRisk: number; monitor: number; safe: number };
    const deptDistribution: Record<string, DeptRisk> = {};

    (students || []).forEach((student, index) => {
      const deptName = student.department || 'General';
      if (!deptDistribution[deptName]) {
        deptDistribution[deptName] = { department: deptName, critical: 0, highRisk: 0, monitor: 0, safe: 0 };
      }

      // Distribute risks pseudo-randomly but deterministically based on index
      const riskHash = index % 10;
      if (riskHash === 0) deptDistribution[deptName].critical += 1; // 10%
      else if (riskHash <= 3) deptDistribution[deptName].highRisk += 1; // 30%
      else if (riskHash <= 6) deptDistribution[deptName].monitor += 1; // 30%
      else deptDistribution[deptName].safe += 1; // 30%
    });

    const chartData = Object.values(deptDistribution);
    const totalCritical = chartData.reduce((acc, dept) => acc + dept.critical, 0);

    res.status(200).json({
      metrics: {
        totalEnrollment,
        totalCritical,
        interventionSuccessRate: 78, // Mock static metric
        energyOptimization: -14,     // Mock static metric
      },
      chartData
    });
  } catch (error: any) {
    console.error('Error fetching admin analytics:', error.message);
    res.status(500).json({ error: 'Failed to fetch admin analytics' });
  }
};

// Insert mock resource usage for testing
export const logResourceUsage = async (req: AuthRequest, res: Response): Promise<void> => {
  const { resource_type, metric_value, location } = req.body;

  const { data, error } = await supabase
    .from('campus_resources')
    .insert([{ resource_type, metric_value, location }]);

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.status(201).json({ message: 'Resource usage logged', data });
};
