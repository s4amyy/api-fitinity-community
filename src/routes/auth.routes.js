const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const validate = require('../middlewares/validate.middleware');
const schemas = require('../validators/schemas');
const ctrl = require('../controllers/auth.controller');

// Limita tentativas de login/cadastro (proteção básica contra força bruta)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Muitas tentativas. Tente novamente mais tarde.' },
});

router.post('/register', limiter, validate({ body: schemas.register }), ctrl.register);
router.post('/login', limiter, validate({ body: schemas.login }), ctrl.login);

module.exports = router;
