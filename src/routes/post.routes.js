const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { uploadImage } = require('../middlewares/upload.middleware');
const schemas = require('../validators/schemas');
const posts = require('../controllers/post.controller');
const comments = require('../controllers/comment.controller');

const idParams = { params: schemas.idParam };

router.use(auth);

// Publicações (upload vem antes da validação porque o multer popula req.body)
router.post('/', uploadImage('posts', 'image'), validate({ body: schemas.createPost }), posts.create);
router.get('/', validate({ query: schemas.pagination }), posts.list);
router.get('/:id', validate(idParams), posts.getById);
router.patch('/:id', uploadImage('posts', 'image'), validate({ ...idParams, body: schemas.updatePost }), posts.update);
router.delete('/:id', validate(idParams), posts.remove);

// Curtidas
router.post('/:id/likes', validate(idParams), posts.like);
router.delete('/:id/likes', validate(idParams), posts.unlike);

// Comentários da publicação
router.post('/:id/comments', validate({ ...idParams, body: schemas.comment }), comments.create);
router.get('/:id/comments', validate(idParams), comments.listByPost);

module.exports = router;
