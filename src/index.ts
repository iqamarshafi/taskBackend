import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import taskRoutes from './routes/task';

dotenv.config();
const app = express();



app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://task-master-btqg.vercel.app',
  ],
  credentials: true,
}));

app.use(express.json());

app.use('/auth', authRoutes);
app.use('/tasks', taskRoutes);

app.listen(5000, () => console.log("🔥 Backend ready on http://localhost:5000"));