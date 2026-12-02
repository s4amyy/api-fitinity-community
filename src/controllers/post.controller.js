const db = require('../config/database');
const AppError = require('../utils/AppError');
const { removeFile, fileUrl } = require('../utils/files');
const posts = require('../repositories/post.repository');

exports.create = async (req, res) => {
  const { content } = req.valid.body;
  const imageUrl = req.file ? fileUrl('posts', req.file) : null;

  const { rows } = await db.query('INSERT INTO posts (user_id, content, image_url) VALUES ($1, $2, $3) RETURNING id', [
    req.user.id,
    content,
    imageUrl,
  ]);
  const post = await posts.findById(rows[0].id, req.user.id);
  res.status(201).json({ success: true, message: 'Publicação criada', data: post });
};

exports.list = async (req, res) => {
  const { page, limit } = req.valid.query;
  const { posts: items, total } = await posts.list(req.user.id, limit, (page - 1) * limit);
  res.json({
    success: true,
    data: items,
    meta: { page, limit, total, total_pages: Math.ceil(total / limit) },
  });
};

exports.getById = async (req, res) => {
  const post = await posts.findById(req.valid.params.id, req.user.id);
  if (!post) throw new AppError(404, 'Publicação não encontrada');
  res.json({ success: true, data: post });
};

exports.update = async (req, res) => {
  const { id } = req.valid.params;
  const { content } = req.valid.body;

  const { rows } = await db.query('SELECT user_id, image_url FROM posts WHERE id = $1', [id]);
  const current = rows[0];
  if (!current) throw new AppError(404, 'Publicação não encontrada');
  if (current.user_id !== req.user.id) throw new AppError(403, 'Você não pode editar a publicação de outro usuário');
  if (content === undefined && !req.file) throw new AppError(422, 'Informe "content" e/ou uma nova imagem');

  const imageUrl = req.file ? fileUrl('posts', req.file) : current.image_url;
  await db.query('UPDATE posts SET content = COALESCE($1, content), image_url = $2, updated_at = NOW() WHERE id = $3', [
    content ?? null,
    imageUrl,
    id,
  ]);
  if (req.file) await removeFile(current.image_url);

  const post = await posts.findById(id, req.user.id);
  res.json({ success: true, message: 'Publicação atualizada', data: post });
};

exports.remove = async (req, res) => {
  const { id } = req.valid.params;

  const { rows } = await db.query('SELECT user_id, image_url FROM posts WHERE id = $1', [id]);
  const current = rows[0];
  if (!current) throw new AppError(404, 'Publicação não encontrada');
  if (current.user_id !== req.user.id) throw new AppError(403, 'Você não pode excluir a publicação de outro usuário');

  await db.query('DELETE FROM posts WHERE id = $1', [id]); // likes e comentários caem em cascata
  await removeFile(current.image_url);
  res.json({ success: true, message: 'Publicação excluída' });
};

exports.like = async (req, res) => {
  const { id } = req.valid.params;
  if (!(await posts.exists(id))) throw new AppError(404, 'Publicação não encontrada');

  const result = await db.query(
    'INSERT INTO likes (user_id, post_id) VALUES ($1, $2) ON CONFLICT (user_id, post_id) DO NOTHING',
    [req.user.id, id]
  );
  const { rows } = await db.query('SELECT COUNT(*)::int AS likes_count FROM likes WHERE post_id = $1', [id]);

  res.status(result.rowCount ? 201 : 200).json({
    success: true,
    message: result.rowCount ? 'Publicação curtida' : 'Você já curtiu esta publicação',
    data: { likes_count: rows[0].likes_count, liked_by_me: true },
  });
};

exports.unlike = async (req, res) => {
  const { id } = req.valid.params;
  if (!(await posts.exists(id))) throw new AppError(404, 'Publicação não encontrada');

  const result = await db.query('DELETE FROM likes WHERE user_id = $1 AND post_id = $2', [req.user.id, id]);
  if (!result.rowCount) throw new AppError(404, 'Você ainda não curtiu esta publicação');

  const { rows } = await db.query('SELECT COUNT(*)::int AS likes_count FROM likes WHERE post_id = $1', [id]);
  res.json({
    success: true,
    message: 'Curtida removida',
    data: { likes_count: rows[0].likes_count, liked_by_me: false },
  });
};
