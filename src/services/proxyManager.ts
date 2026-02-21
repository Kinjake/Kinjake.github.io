import { ProxyAgent } from 'proxy-agent';
import { logger } from '../utils/logger';

export interface ProxyConfig {
  url: string;
  username?: string;
  password?: string;
  agent?: ProxyAgent;
  lastUsed?: Date;
  failCount?: number;
}

export class ProxyManager {
  private proxies: ProxyConfig[] = [];
  private currentIndex = 0;

  constructor() {
    this.loadProxies();
  }

  private loadProxies(): void {
    const proxyList = process.env.PROXY_LIST;
    if (!proxyList) {
      logger.warn('No proxy list configured');
      return;
    }

    this.proxies = proxyList.split(',').map(url => ({
      url: url.trim(),
      failCount: 0,
      lastUsed: new Date(0)
    }));

    logger.info(`Loaded ${this.proxies.length} proxies`);
  }

  async getProxy(): Promise<ProxyConfig | null> {
    if (this.proxies.length === 0) {
      return null;
    }

    const availableProxies = this.proxies.filter(p => (p.failCount || 0) < 3);
    if (availableProxies.length === 0) {
      logger.warn('All proxies failed, resetting fail counts');
      this.proxies.forEach(p => p.failCount = 0);
      return this.getRandomProxy();
    }

    const proxy = this.getRandomProxy(availableProxies);
    
    try {
      if (!proxy.agent) {
        proxy.agent = new ProxyAgent(proxy.url as any);
      }
      
      proxy.lastUsed = new Date();
      return proxy;
    } catch (error) {
      logger.error(`Failed to create proxy agent for ${proxy.url}:`, error);
      this.markProxyFailed(proxy);
      return this.getProxy();
    }
  }

  private getRandomProxy(proxies?: ProxyConfig[]): ProxyConfig {
    const pool = proxies || this.proxies;
    const randomIndex = Math.floor(Math.random() * pool.length);
    return pool[randomIndex];
  }

  markProxyFailed(proxy: ProxyConfig): void {
    proxy.failCount = (proxy.failCount || 0) + 1;
    logger.warn(`Proxy ${proxy.url} failed ${proxy.failCount} times`);
  }

  markProxySuccess(proxy: ProxyConfig): void {
    proxy.failCount = 0;
    proxy.lastUsed = new Date();
  }

  getProxyStats(): any {
    return {
      total: this.proxies.length,
      available: this.proxies.filter(p => (p.failCount || 0) < 3).length,
      failed: this.proxies.filter(p => (p.failCount || 0) >= 3).length,
      proxies: this.proxies.map(p => ({
        url: p.url,
        failCount: p.failCount,
        lastUsed: p.lastUsed
      }))
    };
  }

  async testProxy(proxy: ProxyConfig): Promise<boolean> {
    try {
      const agent = new ProxyAgent(proxy.url as any);
      const response = await fetch('https://httpbin.org/ip') as any;
      const data = await response.json() as any;
      logger.info(`Proxy ${proxy.url} working, IP: ${data.origin}`);
      return true;
    } catch (error) {
      logger.error(`Proxy ${proxy.url} test failed:`, error);
      return false;
    }
  }

  async testAllProxies(): Promise<void> {
    logger.info('Testing all proxies...');
    const promises = this.proxies.map(async (proxy) => {
      const isWorking = await this.testProxy(proxy);
      if (isWorking) {
        this.markProxySuccess(proxy);
      } else {
        this.markProxyFailed(proxy);
      }
    });

    await Promise.all(promises);
    logger.info('Proxy testing completed');
  }
}
