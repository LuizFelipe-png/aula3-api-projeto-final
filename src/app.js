import express from 'express';
import cors from 'cors';
import modalidadesRouter from './routes/modalidadesRouter.js';
import turmasRouter from './routes/turmasRouter.js';
import usuariosRouter from './routes/usuariosRouter.js';
import { login } from './controllers/usuariosController.js';
import { ErroApi } from './erros.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', horario: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.json({
    nome: 'API Gestão de Academia',
    versao: '1.0.0',
    rotas: [
      'GET /health',
      'POST /usuarios',
      'POST /login',
      'CRUD /modalidades',
      'CRUD /turmas',
    ],
  });
});

app.post('/login', login);
app.use('/usuarios', usuariosRouter);
app.use('/modalidades', modalidadesRouter);
app.use('/turmas', turmasRouter);

app.post('/api/login', login);
app.use('/api/usuarios', usuariosRouter);
app.use('/api/modalidades', modalidadesRouter);
app.use('/api/turmas', turmasRouter);

app.use((req, res) => {
  res.status(404).json({
    mensagem: `Rota ${req.method} ${req.originalUrl} não existe.`,
    erro: `Rota ${req.method} ${req.originalUrl} não existe.`,
  });
});

app.use((erro, req, res, next) => {
  if (erro instanceof ErroApi) {
    return res.status(erro.status).json({
      mensagem: erro.message,
      erro: erro.message,
      detalhes: erro.detalhes,
    });
  }
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({
      mensagem: 'JSON inválido no corpo da requisição.',
      erro: 'JSON inválido no corpo da requisição.',
    });
  }
  if (erro.code === 'P2002') {
    return res.status(409).json({
      mensagem: 'Já existe um registro com esse valor.',
      erro: 'Já existe um registro com esse valor.',
    });
  }
  if (erro.code === 'P2003') {
    return res.status(409).json({
      mensagem: 'Não é possível excluir este registro pois existem itens vinculados a ele.',
      erro: 'Não é possível excluir este registro pois existem itens vinculados a ele.',
    });
  }
  console.error(erro);
  res.status(500).json({
    mensagem: 'Erro interno no servidor.',
    erro: 'Erro interno no servidor.',
  });
});

export default app;