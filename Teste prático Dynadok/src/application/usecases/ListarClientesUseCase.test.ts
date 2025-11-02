import { ListarClientesUseCase } from '../../application/usecases/ListarClientesUseCase';
import { IClienteRepository } from '../../domain/repositories/IClienteRepository';
import { Cliente } from '../../domain/entities/Cliente';

describe('ListarClientesUseCase', () => {
  let useCase: ListarClientesUseCase;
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

    useCase = new ListarClientesUseCase(mockRepository);
  });

  it('deve retornar uma lista de clientes', async () => {
    const clientes = [
      new Cliente('João Silva', 'joao@example.com', '11999999999'),
      new Cliente('Maria Santos', 'maria@example.com', '11988888888'),
    ];
    mockRepository.findAll.mockResolvedValue(clientes);

    const result = await useCase.execute();

    expect(mockRepository.findAll).toHaveBeenCalled();
    expect(result).toHaveLength(2);
    expect(result).toBe(clientes);
  });

  it('deve retornar uma lista vazia quando não há clientes', async () => {
    mockRepository.findAll.mockResolvedValue([]);

    const result = await useCase.execute();

    expect(result).toHaveLength(0);
  });
});
