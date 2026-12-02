const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const schemas = require('../validators/schemas');
const ctrl = require('../controllers/comment.controller');

router.use(auth);

router.patch('/:id', validate({ params: schemas.idParam, body: schemas.comment }), ctrl.update);
router.delete('/:id', validate({ params: schemas.idParam }), ctrl.remove);

module.exports = router;
