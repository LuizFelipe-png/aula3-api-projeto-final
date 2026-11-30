// Controller de usuarios: com erros padronizados.
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { lerId } from '../validacao/turmaValidacao.js';

// Nunca devolvemos a senha para o cliente
function publico({ senhaHash, ...resto }) {
  return resto;
}

// Procura outro usuário com o mesmo email, ignorando maiúsculas/minúsculas
async function emailEmUso(email, ignorarId) {
  const outro = await prisma.usuario.findFirst({
    where: {
      email: { equals: String(email), mode: 'insensitive' },
      ...(ignorarId !== undefined && { id: { not: ignorarId } }),
    },
  });
  return outro !== null;
}

async function buscarOuFalhar(id) {
  const usuario = await prisma.usuario.findUnique({ where: { id } });
  if (!usuario) {
    throw new ErroApi(404, 'Usuário não encontrado');
  }
  return usuario;
}

// GET /api/usuarios
export async function listar(req, res) {
  const usuarios = await prisma.usuario.findMany({ orderBy: { id: 'asc' } });
  res.json(usuarios.map(publico));
}

// GET /api/usuarios/:id
export async function buscarPorId(req, res) {
  const id = lerId(req.params.id);
  const usuario = await buscarOuFalhar(id);
  res.json(publico(usuario));
}

// POST /api/usuarios
export async function criar(req, res) {
  const { nome, email, senha } = req.body ?? {};
  const erros = [];

  if (typeof nome !== 'string' || !nome.trim()) {
    erros.push('nome é obrigatório e precisa ser um texto');
  }
  if (typeof email !== 'string' || !email.trim()) {
    erros.push('email é obrigatório e precisa ser um texto');
  }
  if (typeof senha !== 'string' || !senha.trim()) {
    erros.push('senha é obrigatória e precisa ser um texto');
  }

  if (erros.length > 0) {
    throw new ErroApi(400, 'Dados inválidos', erros);
  }

  if (await emailEmUso(email.trim())) {
    throw new ErroApi(409, 'Já existe um usuário com esse email');
  }

  // Ainda sem criptografia: o hash de verdade entra no Encontro 6
  const novo = await prisma.usuario.create({
    data: {
      nome: nome.trim(),
      email: email.trim(),
      senhaHash: String(senha),
    },
  });
  res.status(201).json(publico(novo));
}

// PUT /api/usuarios/:id
export async function atualizar(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);

  const { nome, email, senha } = req.body ?? {};
  const erros = [];

  if (nome !== undefined && (typeof nome !== 'string' || !nome.trim())) {
    erros.push('nome não pode ficar vazio');
  }
  if (email !== undefined && (typeof email !== 'string' || !email.trim())) {
    erros.push('email não pode ficar vazio');
  }
  if (senha !== undefined && (typeof senha !== 'string' || !senha.trim())) {
    erros.push('senha não pode ficar vazia');
  }

  if (erros.length > 0) {
    throw new ErroApi(400, 'Dados inválidos', erros);
  }

  if (email !== undefined && (await emailEmUso(email.trim(), id))) {
    throw new ErroApi(409, 'Já existe um usuário com esse email');
  }

  const atualizado = await prisma.usuario.update({
    where: { id },
    data: {
      nome: nome !== undefined ? nome.trim() : undefined,
      email: email !== undefined ? email.trim() : undefined,
      senhaHash: senha !== undefined ? String(senha) : undefined,
    },
  });
  res.json(publico(atualizado));
}

// DELETE /api/usuarios/:id
export async function excluir(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  await prisma.usuario.delete({ where: { id } });
  res.status(204).send();
}