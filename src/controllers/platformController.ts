import { Router, Request, Response, NextFunction } from 'express';
import { XApiService } from '../services/xApiService';
import { createError } from '../middleware/errorHandler';

const router = Router();
const xApiService = new XApiService();

router.get('/x/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const accountId = req.query.accountId as string;
    
    if (!accountId) {
      throw createError('Account ID required', 400);
    }

    const rateLimit = await xApiService.getRateLimitStatus(accountId);
    const userInfo = await xApiService.getUserInfo(accountId);

    res.json({
      success: true,
      data: {
        platform: 'x',
        accountId,
        rateLimit,
        userInfo,
        status: 'connected'
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/x/post', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { accountId, text, mediaIds } = req.body;
    
    if (!accountId || !text) {
      throw createError('Account ID and text required', 400);
    }

    const result = await xApiService.postTweet(accountId, { text, mediaIds });

    res.json({
      success: true,
      data: {
        platform: 'x',
        postId: result.data?.id,
        text,
        postedAt: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/tiktok/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({
      success: true,
      data: {
        platform: 'tiktok',
        status: 'coming_soon',
        message: 'TikTok API integration in progress'
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/youtube/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({
      success: true,
      data: {
        platform: 'youtube',
        status: 'coming_soon',
        message: 'YouTube API integration in progress'
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/instagram/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({
      success: true,
      data: {
        platform: 'instagram',
        status: 'coming_soon',
        message: 'Instagram API integration in progress'
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
