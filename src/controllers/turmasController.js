// Controller: as regras de cada operação do recurso "turmas".
import { turmas } from '../data/turmas.js';
import { modalidades } from '../data/modalidades.js';

function agora() {
  // formato igual ao dos dados: "2026-01-01 15:57"
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

// GET /api/turmas
export function listar(req, res) {
  res.json(turmas);
}

// GET /api/turmas/:id
export function buscarPorId(req, res) {
  const id = Number(req.params.id);
  const turma = turmas.find((t) => t.id === id);
  if (!turma) {
    return res.status(404).json({ erro: 'Turma não encontrada' });
  }
  res.json(turma);
}

// POST /api/turmas
export function criar(req, res) {
  const { diaSemana, horario, instrutor, vagas, status, modalidadeId } = req.body ?? {};
  if (!diaSemana || !horario || !instrutor) {
    return res.status(400).json({ erro: 'Os campos diaSemana, horario e instrutor são obrigatórios' });
  }
  if (vagas !== undefined && (!Number.isInteger(vagas) || vagas < 0)) {
    return res.status(400).json({ erro: 'O campo vagas deve ser um número inteiro maior ou igual a 0' });
  }
  if (modalidadeId !== undefined && !modalidades.some((m) => m.id === modalidadeId)) {
    return res.status(400).json({ erro: 'modalidadeId não corresponde a uma modalidade existente' });
  }
  const novoId = turmas.length ? Math.max(...turmas.map((t) => t.id)) + 1 : 1;
  const nova = {
    id: novoId,
    diaSemana,
    horario,
    instrutor,
    vagas: vagas ?? 10,
    status: status ?? 'ativa',
    modalidadeId: modalidadeId ?? null,
    criadoEm: agora(),
  };
  turmas.push(nova);
  res.status(201).json(nova);
}

// PUT /api/turmas/:id
export function atualizar(req, res) {
  const id = Number(req.params.id);
  const posicao = turmas.findIndex((t) => t.id === id);
  if (posicao === -1) {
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
  if (dados.modalidadeId !== undefined && !modalidades.some((m) => m.id === dados.modalidadeId)) {
    return res.status(400).json({ erro: 'modalidadeId não corresponde a uma modalidade existente' });
  }
  const atualizada = { ...turmas[posicao], ...dados, id };
  turmas[posicao] = atualizada;
  res.json(atualizada);
}

// DELETE /api/turmas/:id
export function excluir(req, res) {
  const id = Number(req.params.id);
  const posicao = turmas.findIndex((t) => t.id === id);
  if (posicao === -1) {
    return res.status(404).json({ erro: 'Turma não encontrada' });
  }
  turmas.splice(posicao, 1);
  res.status(204).send();
}
