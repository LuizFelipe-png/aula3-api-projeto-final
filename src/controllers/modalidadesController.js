// Controller: as regras de cada operação do recurso "modalidades".
import { modalidades } from '../data/modalidades.js';

export function listar(req, res) {
  res.json(modalidades);
}

export function buscarPorId(req, res) {
  const id = Number(req.params.id);
  const modalidade = modalidades.find((m) => m.id === id);
  if (!modalidade) {
    return res.status(404).json({ erro: 'Modalidade não encontrada' });
  }
  res.json(modalidade);
}

export function criar(req, res) {
  const { nome } = req.body ?? {};
  if (!nome || !String(nome).trim()) {
    return res.status(400).json({ erro: 'O campo nome é obrigatório' });
  }
  const novoId = modalidades.length ? Math.max(...modalidades.map((m) => m.id)) + 1 : 1;
  const nova = { id: novoId, nome: String(nome).trim() };
  modalidades.push(nova);
  res.status(201).json(nova);
}

export function atualizar(req, res) {
  const id = Number(req.params.id);
  const posicao = modalidades.findIndex((m) => m.id === id);
  if (posicao === -1) {
    return res.status(404).json({ erro: 'Modalidade não encontrada' });
  }
  const dados = req.body ?? {};
  if (dados.nome !== undefined && !String(dados.nome).trim()) {
    return res.status(400).json({ erro: 'O campo nome não pode ficar vazio' });
  }
  const atualizada = { ...modalidades[posicao], ...dados, id };
  modalidades[posicao] = atualizada;
  res.json(atualizada);
}

export function excluir(req, res) {
  const id = Number(req.params.id);
  const posicao = modalidades.findIndex((m) => m.id === id);
  if (posicao === -1) {
    return res.status(404).json({ erro: 'Modalidade não encontrada' });
  }
  modalidades.splice(posicao, 1);
  res.status(204).send();
}
