const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const { UPLOADS_ROOT } = require('./utils/files');
const openapi = require('./docs/openapi');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // permite exibir imagens em outro front-end
app.use(cors());
app.use(express.json({ limit: '10kb' }));

app.use('/uploads', express.static(UPLOADS_ROOT));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.get('/api/health', (req, res) => res.json({ success: true, message: 'API Fitinity Community no ar' }));
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
