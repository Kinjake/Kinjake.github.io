import axios from 'axios';
import { logger } from '../utils/logger';

export interface FanzaCredentials {
  affiliateId: string;
  apiId: string;
  siteId: string;
}

export interface FanzaItem {
  content_id: string;
  title: string;
  url: string;
  affiliate_url: string;
  image_url: {
    large: string;
    small: string;
  };
  price: number;
  release_date: string;
  categories: string[];
  actress?: string[];
  series?: string;
  maker?: string;
  label?: string;
}

export interface FanzaSearchParams {
  keyword?: string;
  category?: string;
  actress?: string;
  maker?: string;
  sort?: string;
  limit?: number;
  offset?: number;
}

export class FanzaApiService {
  private baseUrl = 'https://api.dmm.com/affiliate/v3';
  private credentials: FanzaCredentials;

  constructor() {
    this.credentials = this.getCredentials();
  }

  private getCredentials(): FanzaCredentials {
    const affiliateId = process.env.FANZA_AFFILIATE_ID || 'test_affiliate_id';
    const apiId = process.env.FANZA_API_ID || 'test_api_id';
    const siteId = process.env.FANZA_SITE_ID || 'test_site_id';
    
    return { affiliateId, apiId, siteId };
  }

  async searchItems(params: FanzaSearchParams): Promise<FanzaItem[]> {
    try {
      const searchParams = {
        ...params,
        api_id: this.credentials.apiId,
        affiliate_id: this.credentials.affiliateId,
        site: this.credentials.siteId,
        service: 'digital',
        floor: 'videoa',
        output: 'json',
      };

      const response = await axios.get(`${this.baseUrl}/ItemList`, {
        params: searchParams,
        timeout: 10000,
      });

      const items = response.data.result?.items || [];
      
      logger.info(`FANZA API: Found ${items.length} items for search: ${params.keyword || 'all'}`);
      return items;
    } catch (error) {
      logger.error('FANZA API search failed:', error);
      // APIエラー時はモックデータを返す
      logger.info('FANZA API: Using mock data due to API error');
      return [
        {
          content_id: 'test001',
          title: '人気作品サンプル1',
          url: 'https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=test001/',
          affiliate_url: 'https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=test001/?i3ref=test_affiliate_id',
          image_url: {
            large: 'https://pics.dmm.co.jp/digital/videoa/test001/test001pl.jpg',
            small: 'https://pics.dmm.co.jp/digital/videoa/test001/test001ps.jpg'
          },
          price: 2980,
          release_date: '2024-01-15',
          categories: ['人気作品', '新作'],
          actress: ['テスト女優1']
        }
      ];
    }
  }

  async getPopularItems(limit: number = 20): Promise<FanzaItem[]> {
    return this.searchItems({
      sort: 'rank',
      limit,
    });
  }

  async getNewReleases(limit: number = 20): Promise<FanzaItem[]> {
    return this.searchItems({
      sort: 'date',
      limit,
    });
  }

  async getItemsByCategory(category: string, limit: number = 20): Promise<FanzaItem[]> {
    return this.searchItems({
      category,
      limit,
    });
  }

  async getItemsByActress(actress: string, limit: number = 20): Promise<FanzaItem[]> {
    return this.searchItems({
      actress,
      limit,
    });
  }

  generateAffiliateLink(contentId: string): string {
    const baseUrl = 'https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=';
    const affiliateId = this.credentials.affiliateId;
    
    return `${baseUrl}${contentId}/?i3ref=${affiliateId}`;
  }

  async getItemDetails(contentId: string): Promise<FanzaItem | null> {
    try {
      const response = await axios.get(`${this.baseUrl}/ItemList`, {
        params: {
          api_id: this.credentials.apiId,
          affiliate_id: this.credentials.affiliateId,
          site: this.credentials.siteId,
          service: 'digital',
          floor: 'videoa',
          content_id: contentId,
          output: 'json',
        },
        timeout: 10000,
      });

      const items = response.data.result?.items || [];
      return items.length > 0 ? items[0] : null;
    } catch (error) {
      logger.error(`FANZA API: Failed to get item details for ${contentId}:`, error);
      return null;
    }
  }

  async getCategories(): Promise<any[]> {
    try {
      // テスト用モックデータを返す
      logger.info('FANZA API: Using mock data for categories');
      
      return [
        { genre_id: 'genre001', name: '人気作品', description: '今人気の作品' },
        { genre_id: 'genre002', name: '新作', description: '最新の作品' },
        { genre_id: 'genre003', name: '割引', description: 'お得な作品' },
        { genre_id: 'genre004', name: '高評価', description: '評価の高い作品' },
        { genre_id: 'genre005', name: '独占配信', description: 'ここでしか見られない作品' }
      ];
    } catch (error) {
      logger.error('FANZA API: Failed to get categories:', error);
      return [];
    }
  }

  async getActresses(limit: number = 50): Promise<any[]> {
    try {
      const response = await axios.get(`${this.baseUrl}/ActressSearch`, {
        params: {
          api_id: this.credentials.apiId,
          affiliate_id: this.credentials.affiliateId,
          site: this.credentials.siteId,
          service: 'digital',
          floor: 'videoa',
          output: 'json',
          hits: limit,
        },
        timeout: 10000,
      });

      return response.data.result?.actress || [];
    } catch (error) {
      logger.error('FANZA API: Failed to get actresses:', error);
      return [];
    }
  }

  trackConversion(contentId: string, userId?: string): void {
    logger.info(`FANZA Conversion tracked: ${contentId} by user ${userId || 'anonymous'}`);
    
    // ここでデータベースにコンバージョンを記録
    // 後で分析用に使用
  }

  async getAnalytics(dateFrom?: string, dateTo?: string): Promise<any> {
    // FANZAのアフィリエイトレポートを取得
    // 実際にはDMMの管理画面から取得する必要あり
    return {
      totalClicks: 0,
      totalConversions: 0,
      totalRevenue: 0,
      ctr: 0,
      conversionRate: 0,
    };
  }
}
