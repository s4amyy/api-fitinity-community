# API Fitinity Community

API REST para a comunidade fitness Fitinity: cadastro/login com JWT, perfil com foto, publicações, curtidas e comentários.

**Stack:** Node.js · Express 5 · PostgreSQL · JWT · bcrypt · Multer · Zod (validação) · Swagger

## Pré-requisitos
- Node.js 18+
- PostgreSQL 13+ com um banco criado (ex.: `CREATE DATABASE fitinity;`)

## Instalação e execução
```bash
npm install
cp .env.example .env      # edite DATABASE_URL e JWT_SECRET
npm run migrate           # cria as tabelas
npm run dev               # ou: npm start
```
- API: `https://api-fitinity-community.onrender.com/api`
- Documentação Swagger: `https://api-fitinity-community.onrender.com/api/docs`
- Imagens enviadas ficam em `uploads/` e são servidas em `/uploads/...`

## Variáveis de ambiente
| Variável | Descrição |
|---|---|
| PORT | Porta da API (padrão 3000) |
| DATABASE_URL | String de conexão do PostgreSQL |
| JWT_SECRET | Segredo usado para assinar tokens |
| JWT_EXPIRES_IN | Validade do token (padrão `1d`) |
| BCRYPT_SALT_ROUNDS | Custo do hash (padrão 10) |
| MAX_FILE_SIZE_MB | Tamanho máximo de upload (padrão 2) |

## Endpoints
Todos, exceto `/auth/*`, exigem `Authorization: Bearer <token>`.

| Método | Endpoint | Descrição |
|---|---|---|
| POST | /api/auth/register | Cadastrar usuário |
| POST | /api/auth/login | Login (retorna JWT) |
| GET | /api/users/me | Perfil autenticado |
| PATCH | /api/users/me | Atualizar perfil (name, email) |
| POST | /api/users/me/avatar | Enviar/substituir foto (campo `avatar`) |
| DELETE | /api/users/me/avatar | Excluir foto |
| POST | /api/posts | Criar publicação (`content` + `image` opcional) |
| GET | /api/posts?page=1&limit=10 | Listar publicações |
| GET | /api/posts/:id | Consultar publicação |
| PATCH | /api/posts/:id | Editar publicação própria |
| DELETE | /api/posts/:id | Excluir publicação própria |
| POST | /api/posts/:id/likes | Curtir |
| DELETE | /api/posts/:id/likes | Remover curtida |
| POST | /api/posts/:id/comments | Comentar |
| GET | /api/posts/:id/comments | Listar comentários |
| PATCH | /api/comments/:id | Editar comentário próprio |
| DELETE | /api/comments/:id | Excluir comentário próprio |

## Padrão de resposta
```json
{ "success": true, "message": "...", "data": { } }
{ "success": false, "message": "Dados inválidos", "errors": [{ "field": "email", "message": "E-mail inválido" }] }
```
Códigos usados: 200, 201, 400, 401, 403, 404, 409, 413, 415, 422, 500.

## Decisões técnicas
- **Camadas:** routes → middlewares → controllers → repositories (consultas reutilizadas).
- **Senhas:** hash com bcrypt; nunca retornadas pela API.
- **Autorização:** posts e comentários só podem ser alterados/excluídos pelo dono (403 caso contrário).
- **Upload:** apenas JPEG/PNG/WEBP, limite configurável, nome aleatório (UUID); imagem antiga é apagada ao substituir/excluir; arquivo órfão é removido se a requisição falhar.
- **Banco:** chaves estrangeiras com `ON DELETE CASCADE`; `UNIQUE (user_id, post_id)` em likes.
- **Segurança:** helmet, rate limit em /auth, limite de corpo JSON, segredos em `.env`.

## Roteiro de demonstração
1. Cadastrar usuário e repetir o mesmo e-mail (409).
2. Login válido (200) e inválido (401).
3. `GET /api/users/me` com e sem token (200 / 401).
4. Enviar avatar válido; enviar `.txt` (415) e imagem acima do limite (413).
5. Criar, listar, editar e excluir uma publicação.
6. Com outro usuário, tentar editar/excluir a publicação do primeiro (403).

## Modelagem
`users 1─N posts`, `users 1─N comments`, `users N─N posts (likes)`, `posts 1─N comments`. Veja `db/schema.sql`.
