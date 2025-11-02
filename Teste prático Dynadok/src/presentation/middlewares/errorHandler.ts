import { Request, Response, NextFunction } from 'express';
import { logger } from '../../infrastructure/logger/logger';

export const errorHandler = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  logger.error(`Error: ${error.message}`, { stack: error.stack });

  if (error.message.includes('não encontrado')) {
    res.status(404).json({ error: error.message });
    return;
  }

  if (error.message.includes('Validação falhou') || error.message.includes('Já existe')) {
    res.status(400).json({ error: error.message });
    return;
  }

  res.status(500).json({ error: 'Erro interno do servidor' });
};
