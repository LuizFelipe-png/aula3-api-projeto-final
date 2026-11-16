// Routes: liga cada endereço e método HTTP à função do controller.
import { Router } from 'express';
import { listar, buscarPorId } from '../controllers/chamadosController.js';

const router = Router();

router.get('/', listar);
router.get('/:id', buscarPorId);

export default router;