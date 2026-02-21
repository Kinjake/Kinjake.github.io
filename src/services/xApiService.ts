import { TwitterApi } from 'twitter-api-v2';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import { logger } from '../utils/logger';
import { encrypt, decrypt } from '../utils/encryption';
import { ProxyManager } from './proxyManager';

export interface XCredentials {
  apiKey: string;
  apiSecret: string;
  accessToken: string;
  accessTokenSecret: string;
  bearerToken: string;
}

export interface XPostRequest {
  text: string;
  mediaIds?: string[];
  replyToTweetId?: string;
}

export class XApiService {
  private rateLimiter: RateLimiterMemory;
  private proxyManager: ProxyManager;
  private clients: Map<string, TwitterApi> = new Map();

  constructor() {
    this.rateLimiter = new RateLimiterMemory({
      points: 100,
      duration: 900,
    });
    this.proxyManager = new ProxyManager();
  }

  private getClient(accountId: string): TwitterApi {
    if (!this.clients.has(accountId)) {
      const credentials = this.getCredentials(accountId);
      const client = new TwitterApi({
        appKey: credentials.apiKey,
        appSecret: credentials.apiSecret,
        accessToken: credentials.accessToken,
        accessSecret: credentials.accessTokenSecret,
      });
      this.clients.set(accountId, client);
    }
    return this.clients.get(accountId)!;
  }

  private getCredentials(accountId: string): XCredentials {
    const encrypted = process.env[`X_CREDENTIALS_${accountId}`];
    if (!encrypted) {
      throw new Error(`X credentials not found for account: ${accountId}`);
    }
    return JSON.parse(decrypt(encrypted));
  }

  async postTweet(accountId: string, request: XPostRequest): Promise<any> {
    try {
      await this.rateLimiter.consume(accountId);
      
      const client = this.getClient(accountId);
      const proxy = await this.proxyManager.getProxy();
      
      const options = {
        ...request,
        ...(proxy && { agent: proxy.agent })
      };

      const result = await client.v2.tweet(options.text, options);
      
      logger.info(`Tweet posted successfully for account ${accountId}: ${result.data.id}`);
      return result;
    } catch (error) {
      logger.error(`Failed to post tweet for account ${accountId}:`, error);
      throw error;
    }
  }

  async uploadMedia(accountId: string, mediaBuffer: Buffer, mediaType: string): Promise<string> {
    try {
      await this.rateLimiter.consume(accountId);
      
      const client = this.getClient(accountId);
      const proxy = await this.proxyManager.getProxy();
      
      const options = {
        type: mediaType,
        ...(proxy && { agent: proxy.agent })
      };

      const result = await client.v1.uploadMedia(mediaBuffer, { type: mediaType });
      
      logger.info(`Media uploaded successfully for account ${accountId}: ${result}`);
      return result as string;
    } catch (error) {
      logger.error(`Failed to upload media for account ${accountId}:`, error);
      throw error;
    }
  }

  async getUserInfo(accountId: string): Promise<any> {
    try {
      const client = this.getClient(accountId);
      const result = await client.v2.me();
      return result.data;
    } catch (error) {
      logger.error(`Failed to get user info for account ${accountId}:`, error);
      throw error;
    }
  }

  async getRateLimitStatus(accountId: string): Promise<any> {
    try {
      const client = this.getClient(accountId);
      const result = await client.currentUser();
      return result;
    } catch (error) {
      logger.error(`Failed to get rate limit status for account ${accountId}:`, error);
      throw error;
    }
  }

  async deleteTweet(accountId: string, tweetId: string): Promise<void> {
    try {
      await this.rateLimiter.consume(accountId);
      
      const client = this.getClient(accountId);
      await client.v2.deleteTweet(tweetId);
      
      logger.info(`Tweet ${tweetId} deleted successfully for account ${accountId}`);
    } catch (error) {
      logger.error(`Failed to delete tweet ${tweetId} for account ${accountId}:`, error);
      throw error;
    }
  }

  async searchTweets(accountId: string, query: string, maxResults: number = 10): Promise<any> {
    try {
      const client = this.getClient(accountId);
      const result = await client.v2.search(query, {
        max_results: maxResults,
        'tweet.fields': ['created_at', 'author_id', 'public_metrics']
      });
      
      return result.data;
    } catch (error) {
      logger.error(`Failed to search tweets for account ${accountId}:`, error);
      throw error;
    }
  }

  async rotateAccount(): Promise<string> {
    const accounts = this.getAvailableAccounts();
    if (accounts.length === 0) {
      throw new Error('No available X accounts');
    }

    for (const accountId of accounts) {
      try {
        const rateLimit = await this.getRateLimitStatus(accountId);
        if (rateLimit.remaining > 10) {
          return accountId;
        }
      } catch (error) {
        logger.warn(`Failed to check rate limit for account ${accountId}:`, error);
      }
    }

    throw new Error('All accounts are rate limited');
  }

  private getAvailableAccounts(): string[] {
    const accountIds: string[] = [];
    const envVars = Object.keys(process.env);
    
    for (const envVar of envVars) {
      if (envVar.startsWith('X_CREDENTIALS_')) {
        const accountId = envVar.replace('X_CREDENTIALS_', '');
        accountIds.push(accountId);
      }
    }
    
    return accountIds;
  }
}
