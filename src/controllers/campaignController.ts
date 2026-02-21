import { Router, Request, Response, NextFunction } from 'express';
import { XApiService } from '../services/xApiService';
import { createError } from '../middleware/errorHandler';

const router = Router();
const xApiService = new XApiService();

router.post('/create', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, platforms, content, schedule } = req.body;
    
    if (!name || !platforms || !content) {
      throw createError('Name, platforms, and content required', 400);
    }

    const campaign = {
      id: Date.now().toString(),
      name,
      platforms,
      content,
      schedule: schedule || 'immediate',
      status: 'created',
      createdAt: new Date()
    };

    res.json({
      success: true,
      data: campaign
    });
  } catch (error) {
    next(error);
  }
});

router.post('/:campaignId/post', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { campaignId } = req.params;
    const { platform, content } = req.body;

    if (!platform || !content) {
      throw createError('Platform and content required', 400);
    }

    let result;
    switch (platform) {
      case 'x':
        const accountId = await xApiService.rotateAccount();
        result = await xApiService.postTweet(accountId, { text: content });
        break;
      default:
        throw createError(`Platform ${platform} not supported yet`, 400);
    }

    res.json({
      success: true,
      data: {
        campaignId,
        platform,
        postId: result.data?.id,
        status: 'posted'
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const campaigns = [
      {
        id: '1',
        name: 'Sample Campaign',
        platforms: ['x', 'tiktok'],
        status: 'active',
        createdAt: new Date()
      }
    ];

    res.json({
      success: true,
      data: campaigns
    });
  } catch (error) {
    next(error);
  }
});

export default router;
