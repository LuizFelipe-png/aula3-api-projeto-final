# API Gestão de Academia

API REST para gestão de academia: organiza modalidades, turmas e usuários (alunos), base para matrículas, pagamentos e demais rotinas. Desenvolvida no Curso Técnico em Desenvolvimento de Sistemas (SENAI), com Node.js e Express.

## Como abrir

Neste repositório: **Code > Codespaces > Create codespace on main** (ou abra o codespace que já existe).

## Links

| Projeto | Link |
|---|---|
| Front-end (Vercel) | https://fitnex-gestao.vercel.app/ |
| API (Render) | https://aula3-api-projeto-final.onrender.com |
| Repositório do front-end | https://github.com/LuizFelipe-png/fitnex-gestao |

> A API está no plano gratuito do Render: se ficar um tempo sem uso, a primeira requisição pode demorar cerca de 1 minuto para responder.

## Como rodar

```bash
npm install
cp .env.example .env
npm run dev
```

A API sobe em `http://localhost:3333`.

## Estrutura

```
src/
├── app.js          # monta o Express: middlewares, rotas, 404 e tratamento de erros
├── server.js       # liga o servidor na porta
├── routes/         # liga método + endereço à função do controller
├── controllers/    # regras de cada operação (validações e status)
└── data/           # armazenamento em memória (vira PostgreSQL no encontro 4)
postman/            # coleção do Postman (Collection v2.1)
```

## Rotas

| Método | Rota | Descrição | Sucesso | Erros |
|---|---|---|---|---|
| GET | `/health` | Saúde da API | 200 | |
| GET | `/api/modalidades` | Lista modalidades | 200 | |
| GET | `/api/modalidades/:id` | Busca uma modalidade | 200 | 404 |
| POST | `/api/modalidades` | Cadastra (`nome`) | 201 | 400 |
| PUT | `/api/modalidades/:id` | Altera | 200 | 400, 404 |
| DELETE | `/api/modalidades/:id` | Exclui | 204 | 404 |
| GET | `/api/turmas` | Lista turmas | 200 | |
| GET | `/api/turmas/:id` | Busca uma turma | 200 | 404 |
| POST | `/api/turmas` | Cadastra (`diaSemana`, `horario`, `instrutor` obrigatórios; `vagas`, `status`, `modalidadeId` opcionais) | 201 | 400 |
| PUT | `/api/turmas/:id` | Altera | 200 | 400, 404 |
| DELETE | `/api/turmas/:id` | Exclui | 204 | 404 |
| GET | `/api/usuarios` | Lista usuários (sem senha) | 200 | |
| GET | `/api/usuarios/:id` | Busca um usuário | 200 | 404 |
| POST | `/api/usuarios` | Cadastra (`nome`, `email`, `senha`) | 201 | 400, 409 (email repetido) |
| PUT | `/api/usuarios/:id` | Altera | 200 | 400, 404, 409 |
| DELETE | `/api/usuarios/:id` | Exclui | 204 | 404 |
| GET | `/api/chamados` e `/api/chamados/:id` | Exemplo da aula (somente leitura) | 200 | 404 |

Rotas inexistentes respondem `404` e JSON malformado responde `400`, ambos em JSON.

> Os dados ficam em memória: ao reiniciar a API eles voltam ao estado inicial.

## Postman

Importe `postman/api-projeto-final.postman_collection.json`. A variável `baseUrl` já aponta para `http://localhost:3333` (no Codespaces, troque pela URL pública da porta 3333). As 9 primeiras requisições devem ser rodadas em ordem, com a API recém-reiniciada; cada uma já tem um teste do status esperado.
