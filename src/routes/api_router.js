const express = require('express');

const v1Router = require('./v1/index');

const apiRouter = express.Router();

// All v1 routes are prefixed with /api/v1
apiRouter.use('/v1', v1Router);

module.exports = apiRouter;
