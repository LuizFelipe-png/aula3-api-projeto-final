// Controller: as regras de cada operação do recurso "usuarios".
import { usuarios } from '../data/usuarios.js';

function agora() {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

// Nunca devolvemos a senha para o cliente
function publico({ senhaHash, ...resto }) {
  return resto;
}

// GET /api/usuarios
export function listar(req, res) {
  res.json(usuarios.map(publico));
}

// GET /api/usuarios/:id
export function buscarPorId(req, res) {
  const id = Number(req.params.id);
  const usuario = usuarios.find((u) => u.id === id);
  if (!usuario) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }
  res.json(publico(usuario));
}

// POST /api/usuarios
export function criar(req, res) {
  const { nome, email, senha } = req.body ?? {};
  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: 'Os campos nome, email e senha são obrigatórios' });
  }
  if (usuarios.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ erro: 'Já existe um usuário com esse email' });
  }
  const novoId = usuarios.length ? Math.max(...usuarios.map((u) => u.id)) + 1 : 1;
  // Ainda sem criptografia: o hash de verdade entra quando vier a autenticação
  const novo = { id: novoId, nome, email, senhaHash: String(senha), criadoEm: agora() };
  usuarios.push(novo);
  res.status(201).json(publico(novo));
}

// PUT /api/usuarios/:id
export function atualizar(req, res) {
  const id = Number(req.params.id);
  const posicao = usuarios.findIndex((u) => u.id === id);
  if (posicao === -1) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }
  const { senha, ...dados } = req.body ?? {};
  for (const campo of ['nome', 'email']) {
    if (dados[campo] !== undefined && !String(dados[campo]).trim()) {
      return res.status(400).json({ erro: `O campo ${campo} não pode ficar vazio` });
    }
  }
  if (
    dados.email !== undefined &&
    usuarios.some((u) => u.id !== id && u.email.toLowerCase() === String(dados.email).toLowerCase())
  ) {
    return res.status(409).json({ erro: 'Já existe um usuário com esse email' });
  }
  const atualizado = { ...usuarios[posicao], ...dados, id };
  if (senha !== undefined) atualizado.senhaHash = String(senha);
  // senhaHash não pode ser sobrescrita direto pelo corpo
  else atualizado.senhaHash = usuarios[posicao].senhaHash;
  usuarios[posicao] = atualizado;
  res.json(publico(atualizado));
}

// DELETE /api/usuarios/:id
export function excluir(req, res) {
  const id = Number(req.params.id);
  const posicao = usuarios.findIndex((u) => u.id === id);
  if (posicao === -1) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }
  usuarios.splice(posicao, 1);
  res.status(204).send();
}
