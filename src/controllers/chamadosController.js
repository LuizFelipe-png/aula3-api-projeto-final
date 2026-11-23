// Controller: as regras de cada operação de chamados. Os dados vêm do banco (Prisma).
import { prisma } from '../lib/prisma.js';

// GET /api/chamados
export async function listar(req, res) {
  const chamados = await prisma.chamado.findMany({ orderBy: { id: 'asc' } });
  res.json(chamados);
}

// GET /api/chamados/:id
export async function buscarPorId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ erro: 'O id precisa ser um número' });
  }
  const chamado = await prisma.chamado.findUnique({ where: { id } });
  if (!chamado) {
    return res.status(404).json({ erro: 'Chamado não encontrado' });
  }
  res.json(chamado);
}