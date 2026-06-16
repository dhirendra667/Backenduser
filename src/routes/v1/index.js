const express = require('express');

const userRouter = require('./user_router');
const authRouter = require('./auth_router');

const v1Router = express.Router();

// Mounting all v1 routes
v1Router.use('/users', userRouter);
v1Router.use('/auth', authRouter);

module.exports = v1Router;
