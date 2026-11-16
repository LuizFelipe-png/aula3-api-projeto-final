// Controller: as regras de cada operação do recurso "chamados".
import { chamados } from '../data/chamados.js';

// GET /api/chamados
export function listar(req, res) {
  res.json(chamados);
}

// GET /api/chamados/:id
export function buscarPorId(req, res) {
  const id = Number(req.params.id);
  const chamado = chamados.find((c) => c.id === id);
  if (!chamado) {
    return res.status(404).json({ erro: 'Chamado não encontrado' });
  }
  res.json(chamado);
}