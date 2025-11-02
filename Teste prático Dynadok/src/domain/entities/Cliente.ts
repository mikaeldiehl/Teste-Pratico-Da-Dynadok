import { BaseEntity } from './BaseEntity';

export class Cliente extends BaseEntity {
  constructor(
    public nome: string,
    public email: string,
    public telefone: string
  ) {
    super();
  }

  public validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.nome || this.nome.trim().length === 0) {
      errors.push('Nome é obrigatório');
    }

    if (!this.email || this.email.trim().length === 0) {
      errors.push('Email é obrigatório');
    } else if (!this.isValidEmail(this.email)) {
      errors.push('Email inválido');
    }

    if (!this.telefone || this.telefone.trim().length === 0) {
      errors.push('Telefone é obrigatório');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
