import { MessageBroker, ClienteCadastradoEvent } from './MessageBroker';
import { logger } from '../logger/logger';

export class ClienteConsumer {
  constructor(private messageBroker: MessageBroker) {}

  async start(): Promise<void> {
    await this.messageBroker.consume(async (event: ClienteCadastradoEvent) => {
      logger.info('Processando evento de cliente cadastrado:', {
        id: event.id,
        nome: event.nome,
        email: event.email,
        timestamp: event.timestamp,
      });

      // Aqui você pode adicionar lógica adicional, como:
      // - Enviar email de boas-vindas
      // - Registrar em um sistema de analytics
      // - Atualizar cache
      // - Disparar outros eventos
    });
  }
}
