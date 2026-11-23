// Controller: as regras de cada operação do recurso "usuarios". Os dados vêm do banco (Prisma).
import { prisma } from '../lib/prisma.js';

function lerId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400).json({ erro: 'O id precisa ser um número' });
    return null;
  }
  return id;
}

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

// GET /api/usuarios
export async function listar(req, res) {
  const usuarios = await prisma.usuario.findMany({ orderBy: { id: 'asc' } });
  res.json(usuarios.map(publico));
}

// GET /api/usuarios/:id
export async function buscarPorId(req, res) {
  const id = lerId(req, res);
  if (id === null) return;

  const usuario = await prisma.usuario.findUnique({ where: { id } });
  if (!usuario) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }
  res.json(publico(usuario));
}

// POST /api/usuarios
export async function criar(req, res) {
  const { nome, email, senha } = req.body ?? {};
  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: 'Os campos nome, email e senha são obrigatórios' });
  }
  if (await emailEmUso(email)) {
    return res.status(409).json({ erro: 'Já existe um usuário com esse email' });
  }

  // Ainda sem criptografia: o hash de verdade entra quando vier a autenticação
  const novo = await prisma.usuario.create({
    data: { nome, email, senhaHash: String(senha) },
  });
  res.status(201).json(publico(novo));
}

// PUT /api/usuarios/:id
export async function atualizar(req, res) {
  const id = lerId(req, res);
  if (id === null) return;

  const existente = await prisma.usuario.findUnique({ where: { id } });
  if (!existente) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  const { nome, email, senha } = req.body ?? {};
  for (const [campo, valor] of [['nome', nome], ['email', email]]) {
    if (valor !== undefined && !String(valor).trim()) {
      return res.status(400).json({ erro: `O campo ${campo} não pode ficar vazio` });
    }
  }
  if (email !== undefined && (await emailEmUso(email, id))) {
    return res.status(409).json({ erro: 'Já existe um usuário com esse email' });
  }

  // senhaHash não pode ser sobrescrita direto pelo corpo: só via "senha"
  const atualizado = await prisma.usuario.update({
    where: { id },
    data: {
      nome,
      email,
      senhaHash: senha !== undefined ? String(senha) : undefined,
    },
  });
  res.json(publico(atualizado));
}

// DELETE /api/usuarios/:id
export async function excluir(req, res) {
  const id = lerId(req, res);
  if (id === null) return;

  const existente = await prisma.usuario.findUnique({ where: { id } });
  if (!existente) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }

  await prisma.usuario.delete({ where: { id } });
  res.status(204).send();
}