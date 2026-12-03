import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma.js';

async function main() {
  // 1. Conta padrão de recepcionista para login imediato
  const emailRecepcao = 'recepcao@fitnex.com';
  const usuarioExiste = await prisma.usuario.findFirst({
    where: { email: emailRecepcao },
  });

  if (!usuarioExiste) {
    const senhaHash = await bcrypt.hash('123456', 10);
    await prisma.usuario.create({
      data: {
        nome: 'Recepção FitNex',
        email: emailRecepcao,
        senhaHash,
      },
    });
  }

  // 2. Modalidades
  const modalidadesData = [
    { nome: 'Crossfit', descricao: 'Treinamento funcional de alta intensidade com foco em força e condicionamento.' },
    { nome: 'Musculação', descricao: 'Treinos de hipertrofia, força e resistência muscular acompanhados.' },
    { nome: 'Spinning', descricao: 'Aulas coletivas de ciclismo indoor com foco em resistência cardiovascular.' },
    { nome: 'Muay Thai', descricao: 'Arte marcial tailandesa para condicionamento físico, agilidade e defesa pessoal.' },
    { nome: 'Pilates', descricao: 'Exercícios de controle muscular, postura, flexibilidade e respiração.' },
  ];

  const modalidadesCriadas = {};

  for (const item of modalidadesData) {
    let mod = await prisma.modalidade.findFirst({ where: { nome: item.nome } });
    if (!mod) {
      mod = await prisma.modalidade.create({ data: item });
    }
    modalidadesCriadas[item.nome] = mod.id;
  }

  // 3. Turmas
  const turmasData = [
    {
      nome: 'WOD Matinal Intensivo',
      professor: 'Carla Mendes',
      dias_semana: 'seg, qua, sex',
      horario: '07:00',
      vagas: 12,
      nivel: 'intermediario',
      modalidade_id: modalidadesCriadas['Crossfit'],
    },
    {
      nome: 'Crossfit Fundamentos',
      professor: 'Rafael Costa',
      dias_semana: 'ter, qui',
      horario: '18:30',
      vagas: 3,
      nivel: 'iniciante',
      modalidade_id: modalidadesCriadas['Crossfit'],
    },
    {
      nome: 'Hipertrofia & Força',
      professor: 'Bruno Almeida',
      dias_semana: 'seg, ter, qui, sex',
      horario: '19:00',
      vagas: 15,
      nivel: 'avancado',
      modalidade_id: modalidadesCriadas['Musculação'],
    },
    {
      nome: 'Musculação Adaptação',
      professor: 'Fernanda Lima',
      dias_semana: 'seg, qua, sex',
      horario: '09:00',
      vagas: 10,
      nivel: 'iniciante',
      modalidade_id: modalidadesCriadas['Musculação'],
    },
    {
      nome: 'Spinning Power Night',
      professor: 'Lucas Martins',
      dias_semana: 'ter, qui',
      horario: '20:00',
      vagas: 2,
      nivel: 'intermediario',
      modalidade_id: modalidadesCriadas['Spinning'],
    },
    {
      nome: 'Muay Thai Técnico',
      professor: 'Diego Rocha',
      dias_semana: 'seg, qua, sex',
      horario: '19:30',
      vagas: 8,
      nivel: 'intermediario',
      modalidade_id: modalidadesCriadas['Muay Thai'],
    },
    {
      nome: 'Muay Thai Sparring',
      professor: 'Diego Rocha',
      dias_semana: 'sab',
      horario: '10:00',
      vagas: 6,
      nivel: 'avancado',
      modalidade_id: modalidadesCriadas['Muay Thai'],
    },
    {
      nome: 'Pilates Solo & Postura',
      professor: 'Juliana Alves',
      dias_semana: 'ter, qui',
      horario: '08:00',
      vagas: 10,
      nivel: 'iniciante',
      modalidade_id: modalidadesCriadas['Pilates'],
    },
  ];

  for (const turma of turmasData) {
    const existe = await prisma.turma.findFirst({ where: { nome: turma.nome } });
    if (!existe) {
      await prisma.turma.create({ data: turma });
    }
  }

  console.log('Dados de exemplo inseridos com sucesso!');
  console.log('Login Recepcionista -> E-mail: recepcao@fitnex.com | Senha: 123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });