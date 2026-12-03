// Controller: as regras de cada operação do recurso "modalidades". Os dados vêm do banco (Prisma).
import { prisma } from '../lib/prisma.js';

function lerId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ erro: 'O id precisa ser um número' });
    return null;
  }
  return id;
}

// GET /api/modalidades
export async function listar(req, res) {
  const modalidades = await prisma.modalidade.findMany({ orderBy: { id: 'asc' } });
  res.json(modalidades);
}

// GET /api/modalidades/:id
export async function buscarPorId(req, res) {
  const id = lerId(req, res);
  if (id === null) return;

  const modalidade = await prisma.modalidade.findUnique({ where: { id } });
  if (!modalidade) {
    return res.status(404).json({ erro: 'Modalidade não encontrada' });
  }
  res.json(modalidade);
}

// POST /api/modalidades
export async function criar(req, res) {
  const { nome, descricao } = req.body ?? {};
  if (!nome || !String(nome).trim()) {
    return res.status(400).json({ erro: 'O campo nome é obrigatório' });
  }
  const nova = await prisma.modalidade.create({
    data: {
      nome: String(nome).trim(),
      descricao: String(descricao ?? '').trim(),
    },
  });
  res.status(201).json(nova);
}

// PUT /api/modalidades/:id
export async function atualizar(req, res) {
  const id = lerId(req, res);
  if (id === null) return;

  const existente = await prisma.modalidade.findUnique({ where: { id } });
  if (!existente) {
    return res.status(404).json({ erro: 'Modalidade não encontrada' });
  }

  const { nome, descricao } = req.body ?? {};
  if (nome !== undefined && !String(nome).trim()) {
    return res.status(400).json({ erro: 'O campo nome não pode ficar vazio' });
  }

  const data = {};
  if (nome !== undefined) data.nome = String(nome).trim();
  if (descricao !== undefined) data.descricao = String(descricao).trim();

  const atualizada = await prisma.modalidade.update({
    where: { id },
    data,
  });
  res.json(atualizada);
}

// DELETE /api/modalidades/:id
export async function excluir(req, res) {
  const id = lerId(req, res);
  if (id === null) return;

  const existente = await prisma.modalidade.findUnique({ where: { id } });
  if (!existente) {
    return res.status(404).json({ erro: 'Modalidade não encontrada' });
  }

  await prisma.modalidade.delete({ where: { id } });
  res.status(204).send();
}