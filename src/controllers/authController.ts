import { Router, Request, Response, NextFunction } from 'express';
import { createError } from '../middleware/errorHandler';
import { hashPassword, generateApiKey } from '../utils/encryption';

const router = Router();

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      throw createError('Username and password required', 400);
    }

    res.json({
      success: true,
      data: {
        token: generateApiKey(),
        user: { username }
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password, email } = req.body;
    
    if (!username || !password || !email) {
      throw createError('All fields required', 400);
    }

    const hashedPassword = hashPassword(password);
    
    res.json({
      success: true,
      data: {
        user: { username, email },
        message: 'User registered successfully'
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
