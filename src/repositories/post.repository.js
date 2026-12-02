const db = require('../config/database');

const POST_SELECT = `
  SELECT p.id, p.content, p.image_url, p.created_at, p.updated_at,
         json_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url) AS author,
         (SELECT COUNT(*)::int FROM likes l WHERE l.post_id = p.id)    AS likes_count,
         (SELECT COUNT(*)::int FROM comments c WHERE c.post_id = p.id) AS comments_count,
         EXISTS (SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = $1) AS liked_by_me
  FROM posts p
  JOIN users u ON u.id = p.user_id`;

exports.findById = async (postId, viewerId) => {
  const { rows } = await db.query(`${POST_SELECT} WHERE p.id = $2`, [viewerId, postId]);
  return rows[0];
};

exports.list = async (viewerId, limit, offset) => {
  const { rows } = await db.query(`${POST_SELECT} ORDER BY p.created_at DESC, p.id DESC LIMIT $2 OFFSET $3`, [
    viewerId,
    limit,
    offset,
  ]);
  const { rows: total } = await db.query('SELECT COUNT(*)::int AS total FROM posts');
  return { posts: rows, total: total[0].total };
};

exports.exists = async (postId) => {
  const { rowCount } = await db.query('SELECT 1 FROM posts WHERE id = $1', [postId]);
  return rowCount > 0;
};
