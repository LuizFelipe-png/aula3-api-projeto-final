// app.js: monta a aplicação Express (rotas, middlewares).
// Quem liga o servidor é o server.js. Separar os dois facilita testes e o deploy.
import express from 'express';
import modalidadesRouter from './routes/modalidadesRouter.js';
import turmasRouter from './routes/turmasRouter.js';
import usuariosRouter from './routes/usuariosRouter.js';
import { ErroApi } from './erros.js';

const app = express();

// Permite receber JSON no corpo das requisições
app.use(express.json());

// Rota de saúde: usada por serviços de nuvem para saber se a API está viva
app.get('/health', (req, res) => {
  res.json({ status: 'ok', horario: new Date().toISOString() });
});

// Rota raiz: apresenta a API
app.get('/', (req, res) => {
  res.json({
    nome: 'API Gestão de Academia',
    versao: '0.5.0',
    rotas: [
      'GET /health',
      'CRUD /api/modalidades',
      'CRUD /api/turmas',
      'CRUD /api/usuarios',
    ],
  });
});

app.use('/api/modalidades', modalidadesRouter);
app.use('/api/turmas', turmasRouter);
app.use('/api/usuarios', usuariosRouter);

// 404 em JSON para qualquer rota que não existe (fica depois de todas as rotas)
app.use((req, res) => {
  res.status(404).json({ erro: `Rota ${req.method} ${req.originalUrl} não existe` });
});

// Tratamento de erros: sempre o último app.use. Todo erro sai no mesmo formato.
app.use((erro, req, res, next) => {
  // erros que nós mesmos lançamos com throw new ErroApi(...)
  if (erro instanceof ErroApi) {
    return res.status(erro.status).json({ erro: erro.message, detalhes: erro.detalhes });
  }
  // JSON mal escrito no corpo da requisição
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' });
  }
  // Prisma: valor repetido num campo único (@unique)
  if (erro.code === 'P2002') {
    return res.status(409).json({ erro: 'Já existe um registro com esse valor' });
  }
  // Prisma: tentativa de excluir/alterar registro vinculado a outra tabela (Foreign Key)
  if (erro.code === 'P2003') {
    return res.status(409).json({ erro: 'Não é possível excluir este registro pois existem itens vinculados a ele' });
  }
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno no servidor' });
});

export default app;