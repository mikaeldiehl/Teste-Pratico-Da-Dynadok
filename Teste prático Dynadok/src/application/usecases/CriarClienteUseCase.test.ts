import { CriarClienteUseCase } from '../../application/usecases/CriarClienteUseCase';
import { IClienteRepository } from '../../domain/repositories/IClienteRepository';
import { Cliente } from '../../domain/entities/Cliente';

describe('CriarClienteUseCase', () => {
  let useCase: CriarClienteUseCase;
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

    useCase = new CriarClienteUseCase(mockRepository);
  });

  it('deve criar um cliente com dados válidos', async () => {
    const nome = 'João Silva';
    const email = 'joao@example.com';
    const telefone = '11999999999';

    mockRepository.findByEmail.mockResolvedValue(null);
    const clienteCriado = new Cliente(nome, email, telefone);
    clienteCriado.id = '123';
    mockRepository.create.mockResolvedValue(clienteCriado);

    const result = await useCase.execute(nome, email, telefone);

    expect(mockRepository.findByEmail).toHaveBeenCalledWith(email);
    expect(mockRepository.create).toHaveBeenCalled();
    expect(result.nome).toBe(nome);
    expect(result.email).toBe(email);
    expect(result.telefone).toBe(telefone);
  });

  it('deve falhar quando email já existe', async () => {
    const nome = 'João Silva';
    const email = 'joao@example.com';
    const telefone = '11999999999';

    const clienteExistente = new Cliente(nome, email, telefone);
    mockRepository.findByEmail.mockResolvedValue(clienteExistente);

    await expect(useCase.execute(nome, email, telefone)).rejects.toThrow(
      'Já existe um cliente com este email'
    );

    expect(mockRepository.create).not.toHaveBeenCalled();
  });

  it('deve falhar com dados inválidos', async () => {
    await expect(useCase.execute('', 'email-invalido', '')).rejects.toThrow('Validação falhou');

    expect(mockRepository.findByEmail).not.toHaveBeenCalled();
    expect(mockRepository.create).not.toHaveBeenCalled();
  });
});
