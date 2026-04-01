import { Router } from 'express';
import db from '../db';
import { verifyToken } from '../auth';

const router = Router();

router.get('/questions', verifyToken, (req, res) =>{
    const questions = db.prepare('SELECT * FROM questions ORDER BY id').all();
    res.json(questions);
});

router.post('/responses', verifyToken, (req, res) => {
    const userId = (req as any).userrId;
    const { responses } = req.body;
    if (!responses || !responses.length)
        return res.status(400).json({error: 'No responses are provided.'});

    // Allow re-submission by clearing old answers first
    db.prepare('DELETE FROM responses where user_id = ?').run(userId);

    const insert = db.prepare(
        'INSERT INTO respsonses (user_id, question_id, answer) VALUES (?, ?, ?)' 
    );
    const insertAll = db.transaction((items: any[]) => {
        for (const r of items) {
            insert.run(userId, r.question_id, r.answer);
        }
    });
    insertAll(responses);
    res.json({success: true, message: 'responses saved  successfully'});
});

router.get('/responses/me', verifyToken, (req, res) => {
    const userId = (req as any).userId;
    const responses = db.prepare(`
            SELECT q.title, q.desc_text, r.answer, r.submitted_at
            FROM responses r
            JOIN questions q ON r.question_id = q.id
            WHERE r.User_id = ?
            ORDER BY q.id
        `).all(userId);
        res.json(responses)
});

export default router;