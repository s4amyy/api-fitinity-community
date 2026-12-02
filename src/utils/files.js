const fs = require('fs/promises');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const UPLOADS_ROOT = path.join(PROJECT_ROOT, 'uploads');

// Remove um arquivo salvo em /uploads (ignora caminhos fora da pasta de uploads)
async function removeFile(relativePath) {
  if (!relativePath) return;
  const abs = path.resolve(PROJECT_ROOT, relativePath.replace(/^\/+/, ''));
  if (!abs.startsWith(UPLOADS_ROOT + path.sep)) return;
  try {
    await fs.unlink(abs);
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('Falha ao remover arquivo:', err.message);
  }
}

const fileUrl = (folder, file) => `/uploads/${folder}/${file.filename}`;

module.exports = { removeFile, fileUrl, UPLOADS_ROOT };
