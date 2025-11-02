import { Cliente } from '../../domain/entities/Cliente';
import { IClienteRepository } from '../../domain/repositories/IClienteRepository';

export class CriarClienteUseCase {
  constructor(private clienteRepository: IClienteRepository) {}

  async execute(nome: string, email: string, telefone: string): Promise<Cliente> {
    const cliente = new Cliente(nome, email, telefone);

    const validation = cliente.validate();
    if (!validation.isValid) {
      throw new Error(`Validação falhou: ${validation.errors.join(', ')}`);
    }

    const existingCliente = await this.clienteRepository.findByEmail(email);
    if (existingCliente) {
      throw new Error('Já existe um cliente com este email');
    }

    return await this.clienteRepository.create(cliente);
  }
}
