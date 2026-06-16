const express = require('express');

const { registerUser, loginUser } = require('../../controllers/user_controller');
const { validateRegister, validateLogin } = require('../../middlewares/user_middleware');

const router = express.Router();

// @ROUTE  POST /api/v1/auth/register
// @DESC   Register a new user and receive a JWT token
// @ACCESS Public
router.post('/register', validateRegister, registerUser);

// @ROUTE  POST /api/v1/auth/login
// @DESC   Login with email and password and receive a JWT token
// @ACCESS Public
router.post('/login', validateLogin, loginUser);

module.exports = router;
