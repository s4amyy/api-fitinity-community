require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../src/config/database');

(async () => {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8');
    await db.query(sql);
    console.log('Tabelas criadas/atualizadas com sucesso.');
  } catch (err) {
    console.error('Erro ao executar migração:', err.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
})();
