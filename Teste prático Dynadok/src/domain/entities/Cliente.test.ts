import { Cliente } from '../../domain/entities/Cliente';

describe('Cliente Entity', () => {
  describe('validate', () => {
    it('deve validar um cliente válido', () => {
      const cliente = new Cliente('João Silva', 'joao@example.com', '11999999999');
      const validation = cliente.validate();

      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('deve falhar quando nome está vazio', () => {
      const cliente = new Cliente('', 'joao@example.com', '11999999999');
      const validation = cliente.validate();

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Nome é obrigatório');
    });

    it('deve falhar quando email está vazio', () => {
      const cliente = new Cliente('João Silva', '', '11999999999');
      const validation = cliente.validate();

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Email é obrigatório');
    });

    it('deve falhar quando email é inválido', () => {
      const cliente = new Cliente('João Silva', 'email-invalido', '11999999999');
      const validation = cliente.validate();

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Email inválido');
    });

    it('deve falhar quando telefone está vazio', () => {
      const cliente = new Cliente('João Silva', 'joao@example.com', '');
      const validation = cliente.validate();

      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Telefone é obrigatório');
    });
  });

  describe('BaseEntity properties', () => {
    it('deve ter createdAt e updatedAt ao criar', () => {
      const cliente = new Cliente('João Silva', 'joao@example.com', '11999999999');

      expect(cliente.createdAt).toBeInstanceOf(Date);
      expect(cliente.updatedAt).toBeInstanceOf(Date);
    });

    it('deve atualizar updatedAt ao chamar updateTimestamp', () => {
      const cliente = new Cliente('João Silva', 'joao@example.com', '11999999999');
      const originalUpdatedAt = cliente.updatedAt;

      // Espera 10ms
      setTimeout(() => {
        cliente.updateTimestamp();
        expect(cliente.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
      }, 10);
    });
  });
});
