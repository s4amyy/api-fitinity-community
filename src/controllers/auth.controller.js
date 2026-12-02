const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

exports.register = async (req, res) => {
  const { name, email, password } = req.valid.body;

  const exists = await db.query('SELECT 1 FROM users WHERE email = $1', [email]);
  if (exists.rowCount) throw new AppError(409, 'E-mail já cadastrado');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const { rows } = await db.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     RETURNING id, name, email, avatar_url, created_at`,
    [name, email, passwordHash]
  );

  res.status(201).json({ success: true, message: 'Usuário cadastrado com sucesso', data: rows[0] });
};

exports.login = async (req, res) => {
  const { email, password } = req.valid.body;

  const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];
  const valid = user && (await bcrypt.compare(password, user.password_hash));
  // Mensagem genérica: não revela se o e-mail existe
  if (!valid) throw new AppError(401, 'E-mail ou senha inválidos');

  const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

  res.json({
    success: true,
    message: 'Login realizado com sucesso',
    data: { token, user: { id: user.id, name: user.name, email: user.email, avatar_url: user.avatar_url } },
  });
};
