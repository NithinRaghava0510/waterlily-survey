import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes';
import surveyRoutes from './routes/surveyRoutes';
import './db';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/survey', surveyRoutes);

app.get('/api/health', (_,res) => res.json({status: 'ok'}));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
})
