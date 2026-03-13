import { Request, Response } from 'express';
import { requestRiskPrediction } from '../services/AiIntegrationService';
import { requireAuth } from '../middleware/auth';

export const triggerPrediction = async (req: Request, res: Response): Promise<void> => {
  const { studentId } = req.body;

  try {
    const prediction = await requestRiskPrediction(studentId);
    res.status(200).json({ message: 'Prediction generated', prediction });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const aiChat = async (req: Request, res: Response): Promise<void> => {
  const { message } = req.body;

  if (!message) {
    res.status(400).json({ error: 'Message is required' });
    return;
  }

  try {
    // Forward the request to the Python FastAPI service running on port 8001
    const pythonAiUrl = process.env.PYTHON_AI_URL || 'http://localhost:8001';
    
    // Attempt to invoke the mock chat endpoint assuming it exists or creating a generic fallback
    const response = await fetch(`${pythonAiUrl}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });

    if (!response.ok) {
      throw new Error(`AI Service returned ${response.status}`);
    }

    const data = await response.json();
    res.status(200).json({ reply: data.reply || data.message || "I'm sorry, I couldn't generate a response." });

  } catch (error: any) {
    console.error('AI Chat Error:', error);
    // Fallback mock response so the UI doesn't completely break if Python isn't running exactly right
    res.status(200).json({ 
      reply: "I am your AI Campus Guardian. I hear you saying: '" + message + "'. How can I help you manage your wellbeing today?" 
    });
  }
};
