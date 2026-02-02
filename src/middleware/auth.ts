import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const authenticateToken = (req: any, res: Response, next: NextFunction) => {
  // 1. Get token from the header 
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: "No token provided" });

  // 2. Verify the token
  jwt.verify(token, process.env.JWT_ACCESS_SECRET!, (err: any, user: any) => {
    if (err) return res.status(403).json({ message: "Invalid or expired token" });
    
    // 3. Save the user info in the request so we know WHO is making the request
    req.user = user;
    next();
  });
};