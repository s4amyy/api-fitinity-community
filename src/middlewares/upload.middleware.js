const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const AppError = require('../utils/AppError');
const { UPLOADS_ROOT } = require('../utils/files');

// Apenas imagens; a extensão do arquivo salvo vem do MIME validado (não do nome enviado)
const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const MAX_SIZE = (Number(process.env.MAX_FILE_SIZE_MB) || 2) * 1024 * 1024;

function uploadImage(folder, field) {
  const dir = path.join(UPLOADS_ROOT, folder);
  fs.mkdirSync(dir, { recursive: true });

  const upload = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, dir),
      filename: (req, file, cb) => cb(null, crypto.randomUUID() + ALLOWED[file.mimetype]),
    }),
    limits: { fileSize: MAX_SIZE, files: 1 },
    fileFilter: (req, file, cb) => {
      if (!ALLOWED[file.mimetype]) {
        return cb(new AppError(415, 'Tipo de arquivo não permitido. Envie JPEG, PNG ou WEBP.'));
      }
      cb(null, true);
    },
  });

  return upload.single(field);
}

module.exports = { uploadImage, MAX_SIZE };
