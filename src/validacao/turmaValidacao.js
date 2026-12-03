import { ErroApi } from '../erros.js';

const NIVEIS_VALIDOS = ['iniciante', 'intermediario', 'avancado'];

function normalizarNivel(valor) {
  return String(valor || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function lerId(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroApi(400, 'ID inválido.');
  }
  return id;
}

export function validarTurma(dados, parcial = false) {
  const erros = [];

  if (!parcial || dados.nome !== undefined) {
    if (!dados.nome || String(dados.nome).trim().length < 2) {
      erros.push('O nome da turma é obrigatório.');
    }
  }

  if (!parcial || dados.professor !== undefined) {
    if (!dados.professor || String(dados.professor).trim().length < 2) {
      erros.push('O nome do professor é obrigatório.');
    }
  }

  if (!parcial || dados.dias_semana !== undefined) {
    if (!dados.dias_semana || String(dados.dias_semana).trim().length < 2) {
      erros.push('Os dias da semana são obrigatórios.');
    }
  }

  if (!parcial || dados.horario !== undefined) {
    if (!dados.horario || String(dados.horario).trim().length < 3) {
      erros.push('O horário é obrigatório.');
    }
  }

  if (!parcial || dados.vagas !== undefined) {
    const vagas = Number(dados.vagas);
    if (!Number.isInteger(vagas) || vagas <= 0) {
      erros.push('O número de vagas deve ser maior que zero.');
    }
  }

  if (!parcial || dados.modalidade_id !== undefined) {
    const modalidadeId = Number(dados.modalidade_id);
    if (!Number.isInteger(modalidadeId) || modalidadeId <= 0) {
      erros.push('Selecione uma modalidade válida.');
    }
  }

  if (dados.nivel !== undefined && dados.nivel !== '') {
    const nivelNormalizado = normalizarNivel(dados.nivel);
    if (!NIVEIS_VALIDOS.includes(nivelNormalizado)) {
      erros.push('Nível inválido.');
    } else {
      dados.nivel = nivelNormalizado;
    }
  }

  if (erros.length > 0) {
    throw new ErroApi(400, erros[0]);
  }
}