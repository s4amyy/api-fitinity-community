const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { uploadImage } = require('../middlewares/upload.middleware');
const schemas = require('../validators/schemas');
const ctrl = require('../controllers/user.controller');

router.use(auth);

router.get('/me', ctrl.getMe);
router.patch('/me', validate({ body: schemas.updateProfile }), ctrl.updateMe);
router.post('/me/avatar', uploadImage('avatars', 'avatar'), ctrl.uploadAvatar);
router.delete('/me/avatar', ctrl.deleteAvatar);

module.exports = router;
