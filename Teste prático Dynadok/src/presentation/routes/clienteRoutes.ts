import { Router } from 'express';
import { ClienteController } from '../controllers/ClienteController';

export const createClienteRoutes = (clienteController: ClienteController): Router => {
  const router = Router();

  router.post('/clientes', clienteController.criar);
  router.put('/clientes/:id', clienteController.atualizar);
  router.get('/clientes/:id', clienteController.buscar);
  router.get('/clientes', clienteController.listar);

  return router;
};
