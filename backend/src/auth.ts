import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const SECRET = process.env.JWT_SECRET || 'waterlily_dev_secret';

export const generateToken = (userId: number): string =>
    jwt.sign({userId}, SECRET, { expiresIn: '24h'});

export const verifyToken = (req: Request, res: Response, next: NextFunction)=>{
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')){
        return res.staus(401).json({error: 'No token provided'});
    }
    try{
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, SECRET) as  { userId: number};
        (req as any).userId = decoded.userId;
        next();
    } catch{
        res.status(401).json({error: 'Invalid or expired token'});
    }
};