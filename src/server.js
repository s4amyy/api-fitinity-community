require('dotenv').config();

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error('Defina JWT_SECRET e DATABASE_URL no arquivo .env (veja .env.example).');
  process.exit(1);
}

const app = require('./app');
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
  console.log(`Documentação Swagger: http://localhost:${port}/api/docs`);
});
