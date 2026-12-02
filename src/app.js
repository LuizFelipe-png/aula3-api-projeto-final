import express from 'express';
import cors from 'cors';
import modalidadesRouter from './routes/modalidadesRouter.js';
import turmasRouter from './routes/turmasRouter.js';
import usuariosRouter from './routes/usuariosRouter.js';
import { ErroApi } from './erros.js';

const app = express();

app.use(express.json());
app.use(cors({ origin: env.FRONT_URL }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', horario: new Date().toISOString() });
});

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

app.use((req, res) => {
  res.status(404).json({ erro: `Rota ${req.method} ${req.originalUrl} não existe` });
});

app.use((erro, req, res, next) => {
  if (erro instanceof ErroApi) {
    return res.status(erro.status).json({ erro: erro.message, detalhes: erro.detalhes });
  }
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' });
  }
  if (erro.code === 'P2002') {
    return res.status(409).json({ erro: 'Já existe um registro com esse valor' });
  }
  if (erro.code === 'P2003') {
    return res.status(409).json({ erro: 'Não é possível excluir este registro pois existem itens vinculados a ele' });
  }
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno no servidor' });
});

export default app;