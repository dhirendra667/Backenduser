const express = require('express');

const {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
} = require('../../controllers/user_controller');

const { isLoggedIn } = require('../../middlewares/auth_middleware');
const { validateCreateUser, validateUpdateUser } = require('../../middlewares/user_middleware');

const router = express.Router();

// @ROUTE  GET /api/v1/users
// @DESC   Fetch all users with pagination (?page=1&limit=10)
// @ACCESS Private
router.get('/', isLoggedIn, getAllUsers);

// @ROUTE  GET /api/v1/users/:id
// @DESC   Fetch a single user by their id
// @ACCESS Private
router.get('/:id', isLoggedIn, getUserById);

// @ROUTE  POST /api/v1/users
// @DESC   Create a new user
// @ACCESS Private
router.post('/', isLoggedIn, validateCreateUser, createUser);

// @ROUTE  PUT /api/v1/users/:id
// @DESC   Update a user's name or email by their id
// @ACCESS Private
router.put('/:id', isLoggedIn, validateUpdateUser, updateUser);

// @ROUTE  DELETE /api/v1/users/:id
// @DESC   Delete a user by their id
// @ACCESS Private
router.delete('/:id', isLoggedIn, deleteUser);

module.exports = router;
