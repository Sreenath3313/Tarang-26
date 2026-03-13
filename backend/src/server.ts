import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'AI Campus Guardian Backend API' });
});

import studentRoutes from './routes/studentRouter';
import mentorRoutes from './routes/mentorRouter';
import adminRoutes from './routes/adminRouter';
import aiRoutes from './routes/aiRouter';
import authRoutes from './routes/authRouter';
import userRoutes from './routes/userRouter';

app.use('/api/student', studentRoutes);
app.use('/api/mentor', mentorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
