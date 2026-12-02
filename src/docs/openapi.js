// Documentação OpenAPI 3 (Swagger UI em /api/docs)
const secured = [{ bearerAuth: [] }];
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };
const json = (props, required = []) => ({
  required: true,
  content: { 'application/json': { schema: { type: 'object', required, properties: props } } },
});
const multipart = (field) => ({
  required: true,
  content: {
    'multipart/form-data': {
      schema: { type: 'object', required: [field], properties: { [field]: { type: 'string', format: 'binary' } } },
    },
  },
});
const str = { type: 'string' };
const ok = (description = 'Sucesso') => ({ description });
const errs = { 401: ok('Token ausente/inválido'), 403: ok('Sem permissão'), 404: ok('Não encontrado'), 422: ok('Dados inválidos') };

module.exports = {
  openapi: '3.0.3',
  info: { title: 'Fitinity Community API', version: '1.0.0', description: 'API REST da comunidade fitness Fitinity.' },
  servers: [{ url: '/' }],
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'], summary: 'Cadastrar usuário',
        requestBody: json({ name: str, email: str, password: { type: 'string', minLength: 8 } }, ['name', 'email', 'password']),
        responses: { 201: ok('Criado'), 409: ok('E-mail já cadastrado'), 422: errs[422] },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'], summary: 'Login (retorna JWT)',
        requestBody: json({ email: str, password: str }, ['email', 'password']),
        responses: { 200: ok('Token JWT'), 401: ok('Credenciais inválidas'), 422: errs[422] },
      },
    },
    '/api/users/me': {
      get: { tags: ['Usuários'], summary: 'Perfil autenticado', security: secured, responses: { 200: ok(), 401: errs[401] } },
      patch: {
        tags: ['Usuários'], summary: 'Atualizar perfil', security: secured,
        requestBody: json({ name: str, email: str }),
        responses: { 200: ok(), 401: errs[401], 409: ok('E-mail em uso'), 422: errs[422] },
      },
    },
    '/api/users/me/avatar': {
      post: {
        tags: ['Usuários'], summary: 'Enviar/substituir foto de perfil (JPEG, PNG, WEBP)', security: secured,
        requestBody: multipart('avatar'),
        responses: { 200: ok(), 400: ok('Arquivo ausente'), 401: errs[401], 413: ok('Arquivo grande demais'), 415: ok('Tipo não permitido') },
      },
      delete: { tags: ['Usuários'], summary: 'Excluir foto de perfil', security: secured, responses: { 200: ok(), 401: errs[401], 404: errs[404] } },
    },
    '/api/posts': {
      post: {
        tags: ['Publicações'], summary: 'Criar publicação (imagem opcional)', security: secured,
        requestBody: {
          required: true,
          content: { 'multipart/form-data': { schema: { type: 'object', required: ['content'], properties: { content: str, image: { type: 'string', format: 'binary' } } } } },
        },
        responses: { 201: ok('Criada'), 401: errs[401], 413: ok('Arquivo grande demais'), 415: ok('Tipo não permitido'), 422: errs[422] },
      },
      get: {
        tags: ['Publicações'], summary: 'Listar publicações (paginado)', security: secured,
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 50 } },
        ],
        responses: { 200: ok(), 401: errs[401] },
      },
    },
    '/api/posts/{id}': {
      get: { tags: ['Publicações'], summary: 'Consultar publicação', security: secured, parameters: [idParam], responses: { 200: ok(), 401: errs[401], 404: errs[404] } },
      patch: {
        tags: ['Publicações'], summary: 'Editar publicação própria', security: secured, parameters: [idParam],
        requestBody: {
          content: { 'multipart/form-data': { schema: { type: 'object', properties: { content: str, image: { type: 'string', format: 'binary' } } } } },
        },
        responses: { 200: ok(), 401: errs[401], 403: errs[403], 404: errs[404], 422: errs[422] },
      },
      delete: { tags: ['Publicações'], summary: 'Excluir publicação própria', security: secured, parameters: [idParam], responses: { 200: ok(), 401: errs[401], 403: errs[403], 404: errs[404] } },
    },
    '/api/posts/{id}/likes': {
      post: { tags: ['Interações'], summary: 'Curtir publicação', security: secured, parameters: [idParam], responses: { 200: ok('Já curtida'), 201: ok('Curtida'), 401: errs[401], 404: errs[404] } },
      delete: { tags: ['Interações'], summary: 'Remover curtida', security: secured, parameters: [idParam], responses: { 200: ok(), 401: errs[401], 404: errs[404] } },
    },
    '/api/posts/{id}/comments': {
      post: {
        tags: ['Interações'], summary: 'Comentar publicação', security: secured, parameters: [idParam],
        requestBody: json({ content: str }, ['content']),
        responses: { 201: ok('Criado'), 401: errs[401], 404: errs[404], 422: errs[422] },
      },
      get: { tags: ['Interações'], summary: 'Listar comentários da publicação', security: secured, parameters: [idParam], responses: { 200: ok(), 401: errs[401], 404: errs[404] } },
    },
    '/api/comments/{id}': {
      patch: {
        tags: ['Interações'], summary: 'Editar comentário próprio', security: secured, parameters: [idParam],
        requestBody: json({ content: str }, ['content']),
        responses: { 200: ok(), 401: errs[401], 403: errs[403], 404: errs[404], 422: errs[422] },
      },
      delete: { tags: ['Interações'], summary: 'Excluir comentário próprio', security: secured, parameters: [idParam], responses: { 200: ok(), 401: errs[401], 403: errs[403], 404: errs[404] } },
    },
  },
};
