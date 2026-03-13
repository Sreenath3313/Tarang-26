import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

// Helper function to validate email format
const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, role } = req.body;

    // 1. Basic Validation
    if (!email || !password || !name || !role) {
      res.status(400).json({ error: 'Missing required fields (email, password, name, role)' });
      return;
    }

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Invalid email format' });
      return;
    }

    if (!['student', 'mentor', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Invalid role provided' });
      return;
    }

    if (password.length < 6) {
       res.status(400).json({ error: 'Password must be at least 6 characters long' });
       return;
    }

    // 2. Create user in Supabase Auth (using Service Role Key for elevated privileges)
    // Note: Since supabase instance in config/supabase.ts is initialized with SUPABASE_SERVICE_ROLE_KEY,
    // this acts as an admin client capable of bypassing RLS and creating users directly.
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm for simple hackathon flow
      user_metadata: {
        name,
        role
      }
    });

    if (authError) {
      console.error('Auth Creation Error:', authError);
      res.status(400).json({ error: authError.message });
      return;
    }

    const userId = authData.user?.id;

    if (!userId) {
      res.status(500).json({ error: 'Failed to retrieve nested Auth User ID' });
      return;
    }

    // 3. Insert into public.users table (Using service role bypasses RLS policies)
    const { data: userData, error: dbError } = await supabase
      .from('users')
      .insert([
        {
          id: userId,
          email,
          name,
          role
        }
      ])
      .select()
      .single();

    if (dbError) {
      console.error('DB Insertion Error:', dbError);
      
      // Attempt to rollback Auth user if DB insert fails
      await supabase.auth.admin.deleteUser(userId);
      
      res.status(500).json({ error: `Database constraint error: ${dbError.message}` });
      return;
    }

    res.status(201).json({
      message: 'User registered successfully',
      user: userData
    });

  } catch (err: any) {
    console.error('Registration server error:', err);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
};
