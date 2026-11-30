// validacao/turmaValidacao.js: confere os dados antes de gravar no banco.
// Junta todos os problemas numa lista e responde 400 com todos eles de uma vez.
import { ErroApi } from '../erros.js';

const STATUS_VALIDOS = ['ativa', 'lotada', 'cancelada'];

// parcial = true no PUT: só confere os campos que chegaram
export function validarTurma(dados, parcial = false) {
  const erros = [];

  for (const campo of ['diaSemana', 'instrutor']) {
    if (!parcial || dados[campo] !== undefined) {
      if (typeof dados[campo] !== 'string' || dados[campo].trim() === '') {
        erros.push(`${campo} é obrigatório e precisa ser um texto`);
      }
    }
  }
  if (!parcial || dados.horario !== undefined) {
    if (typeof dados.horario !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(dados.horario)) {
      erros.push('horario é obrigatório e precisa estar no formato HH:MM, como 18:30');
    }
  }
  if (dados.vagas !== undefined) {
    if (!Number.isInteger(dados.vagas) || dados.vagas < 0) {
      erros.push('vagas precisa ser um número inteiro (zero ou mais)');
    }
  }
  if (dados.status !== undefined) {
    if (!STATUS_VALIDOS.includes(dados.status)) {
      erros.push(`status precisa ser: ${STATUS_VALIDOS.join(', ')}`);
    }
  }
  if (dados.modalidadeId !== undefined && dados.modalidadeId !== null) {
    if (!Number.isInteger(dados.modalidadeId) || dados.modalidadeId <= 0) {
      erros.push('modalidadeId precisa ser um número inteiro');
    }
  }

  if (erros.length > 0) {
    throw new ErroApi(400, 'Dados inválidos', erros);
  }
}

// Converte o :id da rota em número. Se não for um inteiro positivo, responde 400.
export function lerId(texto) {
  const id = Number(texto);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroApi(400, 'O id precisa ser um número inteiro positivo');
  }
  return id;
}