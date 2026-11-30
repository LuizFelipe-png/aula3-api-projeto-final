// Controller de turmas: agora com validação, erros padronizados e a modalidade junto.
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { validarTurma, lerId } from '../validacao/turmaValidacao.js';

// traz os dados da modalidade junto com cada turma
const incluir = { modalidade: true };

async function buscarOuFalhar(id) {
  const turma = await prisma.turma.findUnique({ where: { id }, include: incluir });
  if (!turma) {
    throw new ErroApi(404, 'Turma não encontrada');
  }
  return turma;
}

async function conferirModalidade(modalidadeId) {
  if (modalidadeId === undefined || modalidadeId === null) return;
  const modalidade = await prisma.modalidade.findUnique({ where: { id: modalidadeId } });
  if (!modalidade) {
    throw new ErroApi(400, 'Dados inválidos', ['modalidadeId não existe']);
  }
}

// GET /api/turmas
export async function listar(req, res) {
  const turmas = await prisma.turma.findMany({ include: incluir, orderBy: { id: 'asc' } });
  res.json(turmas);
}

// GET /api/turmas/:id
export async function buscarPorId(req, res) {
  const turma = await buscarOuFalhar(lerId(req.params.id));
  res.json(turma);
}

// POST /api/turmas
export async function criar(req, res) {
  const dados = req.body ?? {};
  validarTurma(dados);
  await conferirModalidade(dados.modalidadeId);
  const nova = await prisma.turma.create({
    data: {
      diaSemana: dados.diaSemana,
      horario: dados.horario,
      instrutor: dados.instrutor,
      vagas: dados.vagas,
      status: dados.status,
      modalidadeId: dados.modalidadeId ?? null,
    },
    include: incluir,
  });
  res.status(201).json(nova);
}

// PUT /api/turmas/:id
export async function atualizar(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  const dados = req.body ?? {};
  validarTurma(dados, true);
  await conferirModalidade(dados.modalidadeId);
  const atualizada = await prisma.turma.update({
    where: { id },
    data: {
      diaSemana: dados.diaSemana,
      horario: dados.horario,
      instrutor: dados.instrutor,
      vagas: dados.vagas,
      status: dados.status,
      modalidadeId: dados.modalidadeId,
    },
    include: incluir,
  });
  res.json(atualizada);
}

// DELETE /api/turmas/:id
export async function excluir(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  await prisma.turma.delete({ where: { id } });
  res.status(204).send();
}