const db = require('../config/database');
const AppError = require('../utils/AppError');
const { removeFile, fileUrl } = require('../utils/files');

const PUBLIC_FIELDS = 'id, name, email, avatar_url, created_at';

exports.getMe = async (req, res) => {
  const { rows } = await db.query(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = $1`, [req.user.id]);
  if (!rows[0]) throw new AppError(404, 'Usuário não encontrado');
  res.json({ success: true, data: rows[0] });
};

exports.updateMe = async (req, res) => {
  const { name, email } = req.valid.body;

  if (email) {
    const taken = await db.query('SELECT 1 FROM users WHERE email = $1 AND id <> $2', [email, req.user.id]);
    if (taken.rowCount) throw new AppError(409, 'E-mail já cadastrado');
  }

  const { rows } = await db.query(
    `UPDATE users SET name = COALESCE($1, name), email = COALESCE($2, email)
     WHERE id = $3 RETURNING ${PUBLIC_FIELDS}`,
    [name ?? null, email ?? null, req.user.id]
  );
  res.json({ success: true, message: 'Perfil atualizado', data: rows[0] });
};

exports.uploadAvatar = async (req, res) => {
  if (!req.file) throw new AppError(400, 'Envie uma imagem no campo "avatar" (multipart/form-data)');

  const { rows: old } = await db.query('SELECT avatar_url FROM users WHERE id = $1', [req.user.id]);
  const { rows } = await db.query(`UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING ${PUBLIC_FIELDS}`, [
    fileUrl('avatars', req.file),
    req.user.id,
  ]);

  await removeFile(old[0]?.avatar_url); // substitui a imagem anterior
  res.json({ success: true, message: 'Foto de perfil atualizada', data: rows[0] });
};

exports.deleteAvatar = async (req, res) => {
  const { rows: old } = await db.query('SELECT avatar_url FROM users WHERE id = $1', [req.user.id]);
  if (!old[0]?.avatar_url) throw new AppError(404, 'Usuário não possui foto de perfil');

  await db.query('UPDATE users SET avatar_url = NULL WHERE id = $1', [req.user.id]);
  await removeFile(old[0].avatar_url);
  res.json({ success: true, message: 'Foto de perfil removida' });
};
