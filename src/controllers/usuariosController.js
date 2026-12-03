import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { ErroApi } from '../erros.js';
import { lerId } from '../validacao/turmaValidacao.js';

const SEGREDO = process.env.JWT_SECRET || 'fitnex-chave-secreta-2026';
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_SENHA = 6;

function publico({ senhaHash, ...resto }) {
  return resto;
}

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
    throw new ErroApi(404, 'Usuário não encontrado.');
  }
  return usuario;
}

export async function listar(req, res) {
  const usuarios = await prisma.usuario.findMany({ orderBy: { id: 'asc' } });
  res.json(usuarios.map(publico));
}

export async function buscarPorId(req, res) {
  const id = lerId(req.params.id);
  const usuario = await buscarOuFalhar(id);
  res.json(publico(usuario));
}

export async function criar(req, res) {
  const { nome, email, senha } = req.body ?? {};
  const erros = [];

  if (typeof nome !== 'string' || !nome.trim()) {
    erros.push('O nome é obrigatório.');
  }

  if (typeof email !== 'string' || !email.trim()) {
    erros.push('O e-mail é obrigatório.');
  } else if (!REGEX_EMAIL.test(email.trim())) {
    erros.push('Informe um e-mail válido.');
  }

  if (typeof senha !== 'string' || !senha.trim()) {
    erros.push('A senha é obrigatória.');
  } else if (senha.length < MIN_SENHA) {
    erros.push(`A senha deve ter no mínimo ${MIN_SENHA} caracteres.`);
  }

  if (erros.length > 0) {
    throw new ErroApi(400, erros[0], erros);
  }

  const emailLimpo = email.trim().toLowerCase();
  if (await emailEmUso(emailLimpo)) {
    throw new ErroApi(409, 'Já existe um usuário com esse e-mail.');
  }

  const senhaHash = await bcrypt.hash(String(senha), 10);

  const novo = await prisma.usuario.create({
    data: {
      nome: nome.trim(),
      email: emailLimpo,
      senhaHash,
    },
  });
  res.status(201).json(publico(novo));
}

export async function login(req, res) {
  const { email, senha } = req.body ?? {};

  if (typeof email !== 'string' || !email.trim() || typeof senha !== 'string' || !senha) {
    throw new ErroApi(400, 'Preencha e-mail e senha.');
  }

  const usuario = await prisma.usuario.findFirst({
    where: { email: { equals: email.trim(), mode: 'insensitive' } },
  });

  if (!usuario) {
    throw new ErroApi(401, 'E-mail ou senha incorretos.');
  }

  const senhaConfere = await bcrypt.compare(senha, usuario.senhaHash);
  if (!senhaConfere) {
    throw new ErroApi(401, 'E-mail ou senha incorretos.');
  }

  const token = jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email },
    SEGREDO,
    { expiresIn: '8h' }
  );

  res.json({ token, nome: usuario.nome });
}

export async function atualizar(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);

  const { nome, email, senha } = req.body ?? {};
  const erros = [];

  if (nome !== undefined && (typeof nome !== 'string' || !nome.trim())) {
    erros.push('O nome não pode ficar vazio.');
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !email.trim()) {
      erros.push('O e-mail não pode ficar vazio.');
    } else if (!REGEX_EMAIL.test(email.trim())) {
      erros.push('Informe um e-mail válido.');
    }
  }

  if (senha !== undefined) {
    if (typeof senha !== 'string' || !senha.trim()) {
      erros.push('A senha não pode ficar vazia.');
    } else if (senha.length < MIN_SENHA) {
      erros.push(`A senha deve ter no mínimo ${MIN_SENHA} caracteres.`);
    }
  }

  if (erros.length > 0) {
    throw new ErroApi(400, erros[0], erros);
  }

  if (email !== undefined && (await emailEmUso(email.trim(), id))) {
    throw new ErroApi(409, 'Já existe um usuário com esse e-mail.');
  }

  const atualizado = await prisma.usuario.update({
    where: { id },
    data: {
      nome: nome !== undefined ? nome.trim() : undefined,
      email: email !== undefined ? email.trim().toLowerCase() : undefined,
      senhaHash: senha !== undefined ? await bcrypt.hash(String(senha), 10) : undefined,
    },
  });
  res.json(publico(atualizado));
}

export async function excluir(req, res) {
  const id = lerId(req.params.id);
  await buscarOuFalhar(id);
  await prisma.usuario.delete({ where: { id } });
  res.status(204).send();
}