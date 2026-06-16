const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const { FRONTEND_URL } = require('./config/server_config');
const swaggerSpec = require('./config/swagger_config');
const apiRouter = require('./routes/api_router');

const app = express();

// Built-in middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Third-party middlewares
app.use(cors({ origin: [FRONTEND_URL], credentials: true }));
app.use(morgan('dev'));

// Swagger docs — centralised at /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Server status check route
app.get('/ping', (_req, res) => {
    res.send('Pong');
});

// All API routes are mounted under /api
app.use('/api', apiRouter);

// Default catch all route — 404
app.all('*', (_req, res) => {
    res.status(404).send('OOPS!!! 404 Page Not Found');
});

module.exports = app;
