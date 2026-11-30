// Controller de modalidades (tabela de apoio): com erros padronizados.
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { lerId } from '../validacao/turmaValidacao.js';

function validarNome(nome, obrigatorio) {
  if (nome === undefined && !obrigatorio) return;
  if (typeof nome !== 'string' || nome.trim() === '') {
    throw new ErroApi(400, 'Dados inválidos', ['nome é obrigatório e precisa ser um texto']);
  }
}

async function buscarOuFalhar(id) {
  const modalidade = await prisma.modalidade.findUnique({ where: { id } });
  if (!modalidade) {
    throw new ErroApi(404, 'Modalidade não encontrada');
  }
  return modalidade;
}

// GET /api/modalidades
export async function listar(req, res) {
  const modalidades = await prisma.modalidade.findMany({ orderBy: { nome: 'asc' } });
  res.json(modalidades);
}

// GET /api/modalidades/:id
export async function buscarPorId(req, res) {
  const modalidade = await buscarOuFalhar(lerId(req.params.id));
  res.json(modalidade);
}

// POST /api/modalidades
export async function criar(req, res) {
  const { nome } = req.body ?? {};
  validarNome(nome, true);
  // nome repetido: o banco recusa (@unique) e o app.js responde 409
  const nova = await prisma.modalidade.create({ data: { nome: nome.trim() } });
  res.status(201).json(nova);
}

// PUT /api/modalidades/:id
export async function atualizar(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  const { nome } = req.body ?? {};
  validarNome(nome, false);
  const atualizada = await prisma.modalidade.update({
    where: { id },
    data: nome !== undefined ? { nome: nome.trim() } : {},
  });
  res.json(atualizada);
}

// DELETE /api/modalidades/:id
export async function excluir(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  await prisma.modalidade.delete({ where: { id } });
  res.status(204).send();
}