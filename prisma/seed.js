// prisma/seed.js: popula o banco com dados iniciais para testes.
import { prisma } from '../src/lib/prisma.js';

async function main() {
  // 1. Usuários iniciais (senha ainda em texto puro; o hash entra no Encontro 6)
  await prisma.usuario.upsert({
    where: { email: 'admin@academia.com' },
    update: {},
    create: {
      nome: 'Administrador',
      email: 'admin@academia.com',
      senhaHash: '123456',
    },
  });

  await prisma.usuario.upsert({
    where: { email: 'aluno@academia.com' },
    update: {},
    create: {
      nome: 'Carlos Silva',
      email: 'aluno@academia.com',
      senhaHash: '123456',
    },
  });

  // 2. Modalidades iniciais
  const nomesModalidades = ['Musculação', 'Pilates', 'Spinning', 'CrossFit'];
  const modalidades = {};

  for (const nome of nomesModalidades) {
    modalidades[nome] = await prisma.modalidade.upsert({
      where: { nome },
      update: {},
      create: { nome },
    });
  }

  // 3. Turmas iniciais (só cria se ainda não houver nenhuma turma cadastrada)
  const totalTurmas = await prisma.turma.count();
  if (totalTurmas === 0) {
    await prisma.turma.createMany({
      data: [
        {
          diaSemana: 'Segunda e Quarta',
          horario: '07:00',
          instrutor: 'Prof. Ricardo',
          vagas: 20,
          status: 'aberta',
          modalidadeId: modalidades['Musculação'].id,
        },
        {
          diaSemana: 'Terça e Quinta',
          horario: '08:30',
          instrutor: 'Prof. Mariana',
          vagas: 10,
          status: 'aberta',
          modalidadeId: modalidades['Pilates'].id,
        },
        {
          diaSemana: 'Segunda, Quarta e Sexta',
          horario: '18:30',
          instrutor: 'Prof. Felipe',
          vagas: 15,
          status: 'aberta',
          modalidadeId: modalidades['Spinning'].id,
        },
        {
          diaSemana: 'Terça e Quinta',
          horario: '19:30',
          instrutor: 'Prof. Bruno',
          vagas: 12,
          status: 'aberta',
          modalidadeId: modalidades['CrossFit'].id,
        },
      ],
    });
  }

  console.log('Seed concluído com sucesso!');
}

main()
  .catch((erro) => {
    console.error('Erro ao rodar seed:', erro);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });