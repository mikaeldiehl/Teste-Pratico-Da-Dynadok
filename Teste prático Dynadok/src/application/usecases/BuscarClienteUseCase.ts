import { Cliente } from '../../domain/entities/Cliente';
import { IClienteRepository } from '../../domain/repositories/IClienteRepository';

export class BuscarClienteUseCase {
  constructor(private clienteRepository: IClienteRepository) {}

  async execute(id: string): Promise<Cliente> {
    const cliente = await this.clienteRepository.findById(id);
    if (!cliente) {
      throw new Error('Cliente não encontrado');
    }
    return cliente;
  }
}
