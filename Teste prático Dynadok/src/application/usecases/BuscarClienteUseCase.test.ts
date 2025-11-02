import { BuscarClienteUseCase } from '../../application/usecases/BuscarClienteUseCase';
import { IClienteRepository } from '../../domain/repositories/IClienteRepository';
import { Cliente } from '../../domain/entities/Cliente';

describe('BuscarClienteUseCase', () => {
  let useCase: BuscarClienteUseCase;
  let mockRepository: jest.Mocked<IClienteRepository>;

  beforeEach(() => {
    mockRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByEmail: jest.fn(),
    };

    useCase = new BuscarClienteUseCase(mockRepository);
  });

  it('deve buscar um cliente existente', async () => {
    const cliente = new Cliente('João Silva', 'joao@example.com', '11999999999');
    cliente.id = '123';
    mockRepository.findById.mockResolvedValue(cliente);

    const result = await useCase.execute('123');

    expect(mockRepository.findById).toHaveBeenCalledWith('123');
    expect(result).toBe(cliente);
  });

  it('deve falhar quando cliente não existe', async () => {
    mockRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute('999')).rejects.toThrow('Cliente não encontrado');
  });
});
