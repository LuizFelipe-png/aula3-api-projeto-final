// Routes: liga cada endereço e método HTTP à função do controller.
import { Router } from 'express';
import { listar, buscarPorId, criar, atualizar, excluir } from '../controllers/usuariosController.js';
import { autenticar } from '../middlewares/autenticacao.js';

const router = Router();

router.get('/', autenticar, listar);
router.get('/:id', autenticar, buscarPorId);
router.post('/', criar);
router.put('/:id', autenticar, atualizar);
router.delete('/:id', autenticar, excluir);

export default router;