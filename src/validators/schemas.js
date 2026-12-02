const { z } = require('zod');

const id = z.coerce.number({ invalid_type_error: 'id inválido' }).int().positive();

exports.idParam = z.object({ id });

exports.register = z.object({
  name: z.string({ required_error: 'Nome é obrigatório' }).trim().min(2, 'Nome deve ter ao menos 2 caracteres').max(100),
  email: z.string({ required_error: 'E-mail é obrigatório' }).trim().toLowerCase().email('E-mail inválido').max(255),
  // bcrypt só considera os 72 primeiros bytes da senha
  password: z.string({ required_error: 'Senha é obrigatória' }).min(8, 'Senha deve ter ao menos 8 caracteres').max(72),
});

exports.login = z.object({
  email: z.string({ required_error: 'E-mail é obrigatório' }).trim().toLowerCase().email('E-mail inválido'),
  password: z.string({ required_error: 'Senha é obrigatória' }).min(1, 'Senha é obrigatória'),
});

exports.updateProfile = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    email: z.string().trim().toLowerCase().email('E-mail inválido').max(255).optional(),
  })
  .refine((d) => d.name !== undefined || d.email !== undefined, {
    message: 'Informe ao menos um campo para atualizar (name ou email)',
  });

exports.createPost = z.object({
  content: z.string({ required_error: 'Conteúdo é obrigatório' }).trim().min(1, 'Conteúdo é obrigatório').max(2000),
});

exports.updatePost = z.object({
  content: z.string().trim().min(1, 'Conteúdo não pode ser vazio').max(2000).optional(),
});

exports.comment = z.object({
  content: z.string({ required_error: 'Conteúdo é obrigatório' }).trim().min(1, 'Conteúdo é obrigatório').max(1000),
});

exports.pagination = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
