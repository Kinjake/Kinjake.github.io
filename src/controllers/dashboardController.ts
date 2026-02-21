import { Router, Request, Response, NextFunction } from 'express';
import { createError } from '../middleware/errorHandler';

const router = Router();

router.get('/stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = {
      totalCampaigns: 12,
      activeCampaigns: 5,
      totalPosts: 156,
      scheduledPosts: 23,
      platformStats: {
        x: { posts: 89, engagement: 4.2 },
        tiktok: { posts: 34, engagement: 6.8 },
        youtube: { posts: 23, engagement: 3.1 },
        instagram: { posts: 10, engagement: 5.5 }
      },
      recentActivity: [
        { platform: 'x', action: 'posted', time: '2 hours ago', content: 'New product launch...' },
        { platform: 'tiktok', action: 'scheduled', time: '4 hours ago', content: 'Behind the scenes...' },
        { platform: 'instagram', action: 'posted', time: '6 hours ago', content: 'Team photo...' }
      ]
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
});

router.get('/analytics', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { timeframe = '7d' } = req.query;
    
    const analytics = {
      timeframe,
      engagement: {
        daily: [120, 145, 132, 168, 155, 189, 201],
        total: 1210
      },
      reach: {
        daily: [1200, 1450, 1320, 1680, 1550, 1890, 2010],
        total: 12100
      },
      conversions: {
        daily: [12, 14, 13, 16, 15, 18, 20],
        total: 108
      }
    };

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    next(error);
  }
});

router.get('/alerts', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const alerts = [
      {
        id: 1,
        type: 'warning',
        message: 'X account rate limit approaching',
        platform: 'x',
        time: '30 minutes ago'
      },
      {
        id: 2,
        type: 'success',
        message: 'Campaign "Summer Sale" completed successfully',
        platform: 'all',
        time: '2 hours ago'
      },
      {
        id: 3,
        type: 'error',
        message: 'TikTok API connection failed',
        platform: 'tiktok',
        time: '4 hours ago'
      }
    ];

    res.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    next(error);
  }
});

export default router;
