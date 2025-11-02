import { createClient, RedisClientType } from 'redis';
import { logger } from '../logger/logger';

export class CacheService {
  private client: RedisClientType;

  constructor(host: string, port: number) {
    this.client = createClient({
      socket: {
        host,
        port,
      },
    });

    this.client.on('error', (err) => logger.error('Redis Client Error', err));
  }

  async connect(): Promise<void> {
    await this.client.connect();
    logger.info('Redis conectado');
  }

  async disconnect(): Promise<void> {
    await this.client.quit();
    logger.info('Redis desconectado');
  }

  async get(key: string): Promise<string | null> {
    return await this.client.get(key);
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (ttl) {
      await this.client.setEx(key, ttl, value);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }
}
