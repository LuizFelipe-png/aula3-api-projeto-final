// app.js: monta a aplicação Express (rotas, middlewares).
// Quem liga o servidor é o server.js. Separar os dois facilita testes e o deploy.
import express from 'express';
import chamadosRouter from './routes/chamadosRouter.js';
import modalidadesRouter from './routes/modalidadesRouter.js';
import turmasRouter from './routes/turmasRouter.js';
import usuariosRouter from './routes/usuariosRouter.js';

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
    versao: '0.3.0',
    rotas: [
      'GET /health',
      'CRUD /api/modalidades',
      'CRUD /api/turmas',
      'CRUD /api/usuarios',
      'GET /api/chamados',
    ],
  });
});

app.use('/api/chamados', chamadosRouter);
app.use('/api/modalidades', modalidadesRouter);
app.use('/api/turmas', turmasRouter);
app.use('/api/usuarios', usuariosRouter);

// 404 em JSON para qualquer rota que não existe (fica depois de todas as rotas)
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

// Tratamento de erros (fica por último): JSON malformado vira 400, o resto 500
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' });
  }
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

export default app;
