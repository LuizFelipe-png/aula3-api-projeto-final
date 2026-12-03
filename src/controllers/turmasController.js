import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { validarTurma, lerId } from '../validacao/turmaValidacao.js';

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
  const modalidade = await prisma.modalidade.findUnique({
    where: { id: Number(modalidadeId) },
  });
  if (!modalidade) {
    throw new ErroApi(400, 'Modalidade não encontrada.');
  }
}

export async function listar(req, res) {
  const turmas = await prisma.turma.findMany({ include: incluir, orderBy: { id: 'asc' } });
  res.json(turmas);
}

export async function buscarPorId(req, res) {
  const turma = await buscarOuFalhar(lerId(req.params.id));
  res.json(turma);
}

export async function criar(req, res) {
  const dados = req.body ?? {};
  validarTurma(dados);
  const modalidadeId = Number(dados.modalidade_id);
  await conferirModalidade(modalidadeId);

  const nova = await prisma.turma.create({
    data: {
      nome: String(dados.nome).trim(),
      professor: String(dados.professor).trim(),
      dias_semana: String(dados.dias_semana).trim(),
      horario: String(dados.horario).trim(),
      vagas: Number(dados.vagas),
      nivel: dados.nivel || 'iniciante',
      modalidade_id: modalidadeId,
    },
    include: incluir,
  });
  res.status(201).json(nova);
}

export async function atualizar(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  const dados = req.body ?? {};
  validarTurma(dados, true);

  if (dados.modalidade_id !== undefined) {
    await conferirModalidade(dados.modalidade_id);
  }

  const dataAtualizacao = {};
  if (dados.nome !== undefined) dataAtualizacao.nome = String(dados.nome).trim();
  if (dados.professor !== undefined) dataAtualizacao.professor = String(dados.professor).trim();
  if (dados.dias_semana !== undefined) dataAtualizacao.dias_semana = String(dados.dias_semana).trim();
  if (dados.horario !== undefined) dataAtualizacao.horario = String(dados.horario).trim();
  if (dados.vagas !== undefined) dataAtualizacao.vagas = Number(dados.vagas);
  if (dados.nivel !== undefined) dataAtualizacao.nivel = dados.nivel;
  if (dados.modalidade_id !== undefined) dataAtualizacao.modalidade_id = Number(dados.modalidade_id);

  const atualizada = await prisma.turma.update({
    where: { id },
    data: dataAtualizacao,
    include: incluir,
  });
  res.json(atualizada);
}

export async function excluir(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  await prisma.turma.delete({ where: { id } });
  res.status(204).send();
}