const fs = require('fs/promises');
const multer = require('multer');
const AppError = require('../utils/AppError');

exports.notFound = (req, res) => {
  res.status(404).json({ success: false, message: 'Rota não encontrada' });
};

exports.errorHandler = async (err, req, res, next) => {
  // Se algo falhou depois do upload, apaga o arquivo órfão
  if (req.file?.path) await fs.unlink(req.file.path).catch(() => {});

  if (err instanceof AppError) {
    return res.status(err.status).json({ success: false, message: err.message, ...(err.errors && { errors: err.errors }) });
  }
  if (err instanceof multer.MulterError) {
    const tooBig = err.code === 'LIMIT_FILE_SIZE';
    return res.status(tooBig ? 413 : 400).json({
      success: false,
      message: tooBig ? 'Arquivo acima do tamanho máximo permitido' : `Erro no upload: ${err.message}`,
    });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'JSON inválido' });
  }
  if (err.code === '23505') {
    return res.status(409).json({ success: false, message: 'Registro já existe' });
  }

  console.error(err);
  res.status(500).json({ success: false, message: 'Erro interno do servidor' });
};
