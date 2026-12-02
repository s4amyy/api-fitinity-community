const db = require('../config/database');
const AppError = require('../utils/AppError');
const posts = require('../repositories/post.repository');

const COMMENT_SELECT = `
  SELECT c.id, c.post_id, c.content, c.created_at, c.updated_at,
         json_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url) AS author
  FROM comments c JOIN users u ON u.id = c.user_id`;

exports.create = async (req, res) => {
  const postId = req.valid.params.id;
  if (!(await posts.exists(postId))) throw new AppError(404, 'Publicação não encontrada');

  const { rows } = await db.query('INSERT INTO comments (user_id, post_id, content) VALUES ($1, $2, $3) RETURNING id', [
    req.user.id,
    postId,
    req.valid.body.content,
  ]);
  const { rows: comment } = await db.query(`${COMMENT_SELECT} WHERE c.id = $1`, [rows[0].id]);
  res.status(201).json({ success: true, message: 'Comentário criado', data: comment[0] });
};

exports.listByPost = async (req, res) => {
  const postId = req.valid.params.id;
  if (!(await posts.exists(postId))) throw new AppError(404, 'Publicação não encontrada');

  const { rows } = await db.query(`${COMMENT_SELECT} WHERE c.post_id = $1 ORDER BY c.created_at ASC, c.id ASC`, [postId]);
  res.json({ success: true, data: rows });
};

async function getOwnComment(commentId, userId, action) {
  const { rows } = await db.query('SELECT id, user_id FROM comments WHERE id = $1', [commentId]);
  if (!rows[0]) throw new AppError(404, 'Comentário não encontrado');
  if (rows[0].user_id !== userId) throw new AppError(403, `Você não pode ${action} o comentário de outro usuário`);
}

exports.update = async (req, res) => {
  const { id } = req.valid.params;
  await getOwnComment(id, req.user.id, 'editar');

  await db.query('UPDATE comments SET content = $1, updated_at = NOW() WHERE id = $2', [req.valid.body.content, id]);
  const { rows } = await db.query(`${COMMENT_SELECT} WHERE c.id = $1`, [id]);
  res.json({ success: true, message: 'Comentário atualizado', data: rows[0] });
};

exports.remove = async (req, res) => {
  const { id } = req.valid.params;
  await getOwnComment(id, req.user.id, 'excluir');

  await db.query('DELETE FROM comments WHERE id = $1', [id]);
  res.json({ success: true, message: 'Comentário excluído' });
};
