// Controller: as regras de cada operação do recurso "turmas". Os dados vêm do banco (Prisma).
import { prisma } from '../lib/prisma.js';

function lerId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ erro: 'O id precisa ser um número' });
    return null;
  }
  return id;
}

async function modalidadeExiste(modalidadeId) {
  const modalidade = await prisma.modalidade.findUnique({ where: { id: modalidadeId } });
  return modalidade !== null;
}

// GET /api/turmas
export async function listar(req, res) {
  const turmas = await prisma.turma.findMany({ orderBy: { id: 'asc' } });
  res.json(turmas);
}

// GET /api/turmas/:id
export async function buscarPorId(req, res) {
  const id = lerId(req, res);
  if (id === null) return;

  const turma = await prisma.turma.findUnique({ where: { id } });
  if (!turma) {
    return res.status(404).json({ erro: 'Turma não encontrada' });
  }
  res.json(turma);
}

// POST /api/turmas
export async function criar(req, res) {
  const { diaSemana, horario, instrutor, vagas, status, modalidadeId } = req.body ?? {};
  if (!diaSemana || !horario || !instrutor) {
    return res.status(400).json({ erro: 'Os campos diaSemana, horario e instrutor são obrigatórios' });
  }
  if (vagas !== undefined && (!Number.isInteger(vagas) || vagas < 0)) {
    return res.status(400).json({ erro: 'O campo vagas deve ser um número inteiro maior ou igual a 0' });
  }
  if (modalidadeId !== undefined && modalidadeId !== null && !(await modalidadeExiste(modalidadeId))) {
    return res.status(400).json({ erro: 'modalidadeId não corresponde a uma modalidade existente' });
  }

  const nova = await prisma.turma.create({
    data: {
      diaSemana,
      horario,
      instrutor,
      vagas: vagas ?? 10,
      status: status ?? 'ativa',
      modalidadeId: modalidadeId ?? null,
    },
  });
  res.status(201).json(nova);
}

// PUT /api/turmas/:id
export async function atualizar(req, res) {
  const id = lerId(req, res);
  if (id === null) return;

  const existente = await prisma.turma.findUnique({ where: { id } });
  if (!existente) {
    return res.status(404).json({ erro: 'Turma não encontrada' });
  }

  const dados = req.body ?? {};
  for (const campo of ['diaSemana', 'horario', 'instrutor']) {
    if (dados[campo] !== undefined && !String(dados[campo]).trim()) {
      return res.status(400).json({ erro: `O campo ${campo} não pode ficar vazio` });
    }
  }
  if (dados.vagas !== undefined && (!Number.isInteger(dados.vagas) || dados.vagas < 0)) {
    return res.status(400).json({ erro: 'O campo vagas deve ser um número inteiro maior ou igual a 0' });
  }
  if (dados.modalidadeId !== undefined && dados.modalidadeId !== null && !(await modalidadeExiste(dados.modalidadeId))) {
    return res.status(400).json({ erro: 'modalidadeId não corresponde a uma modalidade existente' });
  }

  // Aceita só os campos que existem no model, em vez de espalhar o body inteiro
  const { diaSemana, horario, instrutor, vagas, status, modalidadeId } = dados;
  const atualizada = await prisma.turma.update({
    where: { id },
    data: { diaSemana, horario, instrutor, vagas, status, modalidadeId },
  });
  res.json(atualizada);
}

// DELETE /api/turmas/:id
export async function excluir(req, res) {
  const id = lerId(req, res);
  if (id === null) return;

  const existente = await prisma.turma.findUnique({ where: { id } });
  if (!existente) {
    return res.status(404).json({ erro: 'Turma não encontrada' });
  }

  await prisma.turma.delete({ where: { id } });
  res.status(204).send();
}