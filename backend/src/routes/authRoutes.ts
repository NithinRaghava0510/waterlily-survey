import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db';
import { generateToken } from '../auth';

const router = Router();

router.post('/register', async (req, res) => {
    const { email, password} = req.body;
    if(!email || !password)
        return res.status(400).json({error: 'Email and password are required'});
    if (password.length < 6)
        return res.status(400).json({error: 'Password must be atlest 6 characters'});

    try{
        const hashed = await bcrypt.hash(password, 10);
        const result = db.prepare(
            'INSERT INTO users (email, password) VALUES (?, ?)'
        ).run(email,hashed)
        const token = generateToken(result.lastInsertRowid as number);
        res.status(201).json({token, email});
    } catch (e: any) {
        console.error('REGISTER ERROR:', e.message, e.stack);
            if (e.message?.includes('UNIQUE'))
                return res.status(409).json({ error: 'Email already registered' });
            res.status(500).json({ error: 'Server error' });
    }
});

router.post('/login', async (req, res) => {
    const {email, password} = req.body;
    if(!email || !password)
        return res.status(400).json({error: 'Email and password are required'});
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    if(!user) return res.status(401).json({error: 'Invalid credentials'});
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({error: 'Invalid Credentials'});
    const token = generateToken(user.id);
    res.json({token, email});
});

export default router;
