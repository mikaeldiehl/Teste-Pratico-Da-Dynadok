import { Cliente } from '../../domain/entities/Cliente';
import { IClienteRepository } from '../../domain/repositories/IClienteRepository';

export class AtualizarClienteUseCase {
  constructor(private clienteRepository: IClienteRepository) {}

  async execute(id: string, nome?: string, email?: string, telefone?: string): Promise<Cliente> {
    const clienteExistente = await this.clienteRepository.findById(id);
    if (!clienteExistente) {
      throw new Error('Cliente não encontrado');
    }

    if (email && email !== clienteExistente.email) {
      const clienteComEmail = await this.clienteRepository.findByEmail(email);
      if (clienteComEmail) {
        throw new Error('Já existe um cliente com este email');
      }
    }

    const dadosAtualizados: Partial<Cliente> = {};
    if (nome !== undefined) dadosAtualizados.nome = nome;
    if (email !== undefined) dadosAtualizados.email = email;
    if (telefone !== undefined) dadosAtualizados.telefone = telefone;

    const clienteAtualizado = new Cliente(
      nome || clienteExistente.nome,
      email || clienteExistente.email,
      telefone || clienteExistente.telefone
    );

    const validation = clienteAtualizado.validate();
    if (!validation.isValid) {
      throw new Error(`Validação falhou: ${validation.errors.join(', ')}`);
    }

    const resultado = await this.clienteRepository.update(id, dadosAtualizados);
    if (!resultado) {
      throw new Error('Erro ao atualizar cliente');
    }

    return resultado;
  }
}
