import { Db } from 'mongodb';
import { Cliente } from '../../domain/entities/Cliente';
import { IClienteRepository } from '../../domain/repositories/IClienteRepository';
import { BaseRepository } from './BaseRepository';

export class ClienteRepository extends BaseRepository<Cliente> implements IClienteRepository {
  constructor(db: Db) {
    super(db, 'clientes');
  }

  async findByEmail(email: string): Promise<Cliente | null> {
    const document = await this.collection.findOne({ email });
    if (!document) return null;
    return this.mapToEntity(document);
  }

  protected mapToEntity(document: any): Cliente {
    const cliente = new Cliente(document.nome, document.email, document.telefone);
    cliente.id = document._id.toString();
    cliente.createdAt = document.createdAt;
    cliente.updatedAt = document.updatedAt;
    return cliente;
  }
}
