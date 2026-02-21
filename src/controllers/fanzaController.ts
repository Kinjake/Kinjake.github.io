import { Router, Request, Response, NextFunction } from 'express';
import { FanzaApiService } from '../services/fanzaApiService';
import { createError } from '../middleware/errorHandler';

const router = Router();
const fanzaService = new FanzaApiService();

router.get('/search', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { keyword, category, actress, sort, limit = 20, offset = 0 } = req.query;
    
    const searchParams: any = {
      limit: parseInt(limit as string),
      offset: parseInt(offset as string),
    };
    
    if (keyword) searchParams.keyword = keyword;
    if (category) searchParams.category = category;
    if (actress) searchParams.actress = actress;
    if (sort) searchParams.sort = sort;

    const items = await fanzaService.searchItems(searchParams);

    res.json({
      success: true,
      data: {
        items,
        total: items.length,
        params: searchParams,
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/popular', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit = 20 } = req.query;
    
    const items = await fanzaService.getPopularItems(parseInt(limit as string));

    res.json({
      success: true,
      data: {
        items,
        title: '人気商品',
        total: items.length,
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/new', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit = 20 } = req.query;
    
    const items = await fanzaService.getNewReleases(parseInt(limit as string));

    res.json({
      success: true,
      data: {
        items,
        title: '新着商品',
        total: items.length,
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/categories', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await fanzaService.getCategories();

    res.json({
      success: true,
      data: {
        categories,
        total: categories.length,
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/actresses', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit = 50 } = req.query;
    
    const actresses = await fanzaService.getActresses(parseInt(limit as string));

    res.json({
      success: true,
      data: {
        actresses,
        total: actresses.length,
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/item/:contentId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { contentId } = req.params;
    
    const item = await fanzaService.getItemDetails(contentId);
    
    if (!item) {
      throw createError('Item not found', 404);
    }

    res.json({
      success: true,
      data: {
        item,
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/track', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { contentId, userId } = req.body;
    
    if (!contentId) {
      throw createError('Content ID required', 400);
    }

    fanzaService.trackConversion(contentId, userId);

    res.json({
      success: true,
      data: {
        message: 'Conversion tracked successfully',
        contentId,
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/analytics', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { dateFrom, dateTo } = req.query;
    
    const analytics = await fanzaService.getAnalytics(
      dateFrom as string,
      dateTo as string
    );

    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/generate-link/:contentId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { contentId } = req.params;
    
    const affiliateLink = fanzaService.generateAffiliateLink(contentId);

    res.json({
      success: true,
      data: {
        contentId,
        affiliateLink,
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
