import * as amqp from 'amqplib';
import { logger } from '../logger/logger';

export interface ClienteCadastradoEvent {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  timestamp: string;
}

export class MessageBroker {
  private connection: any;
  private channel: any;
  private queueName: string;

  constructor(private url: string, queueName: string) {
    this.queueName = queueName;
  }

  async connect(): Promise<void> {
    try {
      this.connection = await amqp.connect(this.url);
      this.channel = await this.connection.createChannel();
      await this.channel.assertQueue(this.queueName, { durable: true });
      logger.info(`RabbitMQ conectado - Queue: ${this.queueName}`);
    } catch (error) {
      logger.error('Erro ao conectar no RabbitMQ', error);
      throw error;
    }
  }

  async publishClienteCadastrado(event: ClienteCadastradoEvent): Promise<void> {
    if (!this.channel) {
      throw new Error('Canal RabbitMQ não inicializado');
    }

    const message = JSON.stringify(event);
    this.channel.sendToQueue(this.queueName, Buffer.from(message), {
      persistent: true,
    });

    logger.info(`Mensagem publicada: ${event.id}`);
  }

  async consume(callback: (event: ClienteCadastradoEvent) => Promise<void>): Promise<void> {
    if (!this.channel) {
      throw new Error('Canal RabbitMQ não inicializado');
    }

    this.channel.consume(
      this.queueName,
      async (msg: any) => {
        if (msg) {
          try {
            const event: ClienteCadastradoEvent = JSON.parse(msg.content.toString());
            await callback(event);
            this.channel!.ack(msg);
            logger.info(`Mensagem consumida: ${event.id}`);
          } catch (error) {
            logger.error('Erro ao processar mensagem', error);
            this.channel!.nack(msg, false, false);
          }
        }
      },
      { noAck: false }
    );

    logger.info(`Consumidor iniciado para a fila: ${this.queueName}`);
  }

  async disconnect(): Promise<void> {
    if (this.channel) {
      await this.channel.close();
    }
    if (this.connection) {
      await this.connection.close();
    }
    logger.info('RabbitMQ desconectado');
  }
}
