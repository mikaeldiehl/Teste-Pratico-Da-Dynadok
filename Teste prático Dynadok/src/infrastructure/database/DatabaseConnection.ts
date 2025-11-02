import { MongoClient, Db } from 'mongodb';
import { logger } from '../logger/logger';

export class DatabaseConnection {
  private client: MongoClient;
  private db?: Db;

  constructor(uri: string, private dbName: string) {
    this.client = new MongoClient(uri);
  }

  async connect(): Promise<Db> {
    try {
      await this.client.connect();
      this.db = this.client.db(this.dbName);
      logger.info(`MongoDB conectado - Database: ${this.dbName}`);
      return this.db;
    } catch (error) {
      logger.error('Erro ao conectar no MongoDB', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    await this.client.close();
    logger.info('MongoDB desconectado');
  }

  getDb(): Db {
    if (!this.db) {
      throw new Error('Database não inicializado');
    }
    return this.db;
  }
}
