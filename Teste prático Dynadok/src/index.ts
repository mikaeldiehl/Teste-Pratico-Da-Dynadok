import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { DatabaseConnection } from './infrastructure/database/DatabaseConnection';
import { CacheService } from './infrastructure/cache/CacheService';
import { MessageBroker } from './infrastructure/messaging/MessageBroker';
import { ClienteConsumer } from './infrastructure/messaging/ClienteConsumer';
import { ClienteRepository } from './infrastructure/repositories/ClienteRepository';
import { CriarClienteUseCase } from './application/usecases/CriarClienteUseCase';
import { AtualizarClienteUseCase } from './application/usecases/AtualizarClienteUseCase';
import { BuscarClienteUseCase } from './application/usecases/BuscarClienteUseCase';
import { ListarClientesUseCase } from './application/usecases/ListarClientesUseCase';
import { ClienteController } from './presentation/controllers/ClienteController';
import { createClienteRoutes } from './presentation/routes/clienteRoutes';
import { errorHandler } from './presentation/middlewares/errorHandler';
import { logger } from './infrastructure/logger/logger';

dotenv.config();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379');
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
const RABBITMQ_QUEUE = process.env.RABBITMQ_QUEUE || 'cliente_cadastrado';

class App {
  private app: Application;
  private dbConnection: DatabaseConnection;
  private cacheService: CacheService;
  private messageBroker: MessageBroker;
  private clienteConsumer: ClienteConsumer;

  constructor() {
    this.app = express();
    this.dbConnection = new DatabaseConnection(MONGO_URI, 'clientes_db');
    this.cacheService = new CacheService(REDIS_HOST, REDIS_PORT);
    this.messageBroker = new MessageBroker(RABBITMQ_URL, RABBITMQ_QUEUE);
    this.clienteConsumer = new ClienteConsumer(this.messageBroker);
  }

  private setupMiddlewares(): void {
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  private async setupRoutes(): Promise<void> {
    const db = this.dbConnection.getDb();
    const clienteRepository = new ClienteRepository(db);

    const criarClienteUseCase = new CriarClienteUseCase(clienteRepository);
    const atualizarClienteUseCase = new AtualizarClienteUseCase(clienteRepository);
    const buscarClienteUseCase = new BuscarClienteUseCase(clienteRepository);
    const listarClientesUseCase = new ListarClientesUseCase(clienteRepository);

    const clienteController = new ClienteController(
      criarClienteUseCase,
      atualizarClienteUseCase,
      buscarClienteUseCase,
      listarClientesUseCase,
      this.cacheService,
      this.messageBroker
    );

    this.app.use('/api', createClienteRoutes(clienteController));

    this.app.get('/health', (_req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });
  }

  private setupErrorHandling(): void {
    this.app.use(errorHandler);
  }

  async start(): Promise<void> {
    try {
      // Conectar aos serviços
      await this.dbConnection.connect();
      await this.cacheService.connect();
      await this.messageBroker.connect();

      // Iniciar consumer
      await this.clienteConsumer.start();

      // Configurar aplicação
      this.setupMiddlewares();
      await this.setupRoutes();
      this.setupErrorHandling();

      // Iniciar servidor
      this.app.listen(PORT, () => {
        logger.info(`Servidor rodando na porta ${PORT}`);
      });
    } catch (error) {
      logger.error('Erro ao iniciar aplicação', error);
      process.exit(1);
    }
  }

  async stop(): Promise<void> {
    await this.dbConnection.disconnect();
    await this.cacheService.disconnect();
    await this.messageBroker.disconnect();
    logger.info('Aplicação encerrada');
  }
}

const app = new App();

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM recebido');
  await app.stop();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT recebido');
  await app.stop();
  process.exit(0);
});

app.start();
