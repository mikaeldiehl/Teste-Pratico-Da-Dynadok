import { Request, Response, NextFunction } from 'express';
import { CriarClienteUseCase } from '../../application/usecases/CriarClienteUseCase';
import { AtualizarClienteUseCase } from '../../application/usecases/AtualizarClienteUseCase';
import { BuscarClienteUseCase } from '../../application/usecases/BuscarClienteUseCase';
import { ListarClientesUseCase } from '../../application/usecases/ListarClientesUseCase';
import { logger } from '../../infrastructure/logger/logger';
import { CacheService } from '../../infrastructure/cache/CacheService';
import { MessageBroker } from '../../infrastructure/messaging/MessageBroker';

export class ClienteController {
  constructor(
    private criarClienteUseCase: CriarClienteUseCase,
    private atualizarClienteUseCase: AtualizarClienteUseCase,
    private buscarClienteUseCase: BuscarClienteUseCase,
    private listarClientesUseCase: ListarClientesUseCase,
    private cacheService: CacheService,
    private messageBroker: MessageBroker
  ) {}

  criar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { nome, email, telefone } = req.body;

      if (!nome || !email || !telefone) {
        res.status(400).json({ error: 'Nome, email e telefone são obrigatórios' });
        return;
      }

      const cliente = await this.criarClienteUseCase.execute(nome, email, telefone);
      
      // Publicar mensagem de cliente criado
      await this.messageBroker.publishClienteCadastrado({
        id: cliente.id!,
        nome: cliente.nome,
        email: cliente.email,
        telefone: cliente.telefone,
        timestamp: new Date().toISOString(),
      });

      logger.info(`Cliente criado: ${cliente.id}`);
      res.status(201).json(cliente);
    } catch (error) {
      next(error);
    }
  };

  atualizar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { nome, email, telefone } = req.body;

      const cliente = await this.atualizarClienteUseCase.execute(id, nome, email, telefone);
      
      // Invalidar cache
      await this.cacheService.del(`cliente:${id}`);

      logger.info(`Cliente atualizado: ${id}`);
      res.status(200).json(cliente);
    } catch (error) {
      next(error);
    }
  };

  buscar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      // Tentar buscar do cache
      const cached = await this.cacheService.get(`cliente:${id}`);
      if (cached) {
        logger.info(`Cliente encontrado no cache: ${id}`);
        res.status(200).json(JSON.parse(cached));
        return;
      }

      // Buscar do banco
      const cliente = await this.buscarClienteUseCase.execute(id);
      
      // Armazenar no cache por 1 hora
      await this.cacheService.set(`cliente:${id}`, JSON.stringify(cliente), 3600);

      logger.info(`Cliente encontrado: ${id}`);
      res.status(200).json(cliente);
    } catch (error) {
      next(error);
    }
  };

  listar = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const clientes = await this.listarClientesUseCase.execute();
      logger.info(`Listados ${clientes.length} clientes`);
      res.status(200).json(clientes);
    } catch (error) {
      next(error);
    }
  };
}
