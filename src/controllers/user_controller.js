const { StatusCodes } = require('http-status-codes');

const { UserService } = require('../services/index');
const { UserRepository } = require('../repositories/index');

const successResponse = require('../utils/success_response');
const errorResponse = require('../utils/error_response');

// Instantiating repository and injecting it into service
const userRepository = new UserRepository();
const userService = new UserService(userRepository);

// @GET_ALL_USERS
// @ROUTE @GET {{URL}}/api/v1/users
// @ACCESS Private (Logged in users only)
async function getAllUsers(req, res) {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const response = await userService.getAllUsers(page, limit);

        return res
            .status(StatusCodes.OK)
            .json(successResponse('Users fetched successfully', response));
    } catch (error) {
        console.log(error);
        return res
            .status(error.statusCode)
            .json(errorResponse(error.reason, error.errorMessage));
    }
}

// @GET_USER_BY_ID
// @ROUTE @GET {{URL}}/api/v1/users/:id
// @ACCESS Private (Logged in users only)
async function getUserById(req, res) {
    try {
        const response = await userService.getUserById(req.params.id);

        return res
            .status(StatusCodes.OK)
            .json(successResponse('User fetched successfully', response));
    } catch (error) {
        console.log(error);
        return res
            .status(error.statusCode)
            .json(errorResponse(error.reason, error.errorMessage));
    }
}

// @CREATE_USER
// @ROUTE @POST {{URL}}/api/v1/users
// @ACCESS Private (Logged in users only)
async function createUser(req, res) {
    try {
        const response = await userService.createUser(req.body);

        return res
            .status(StatusCodes.CREATED)
            .json(successResponse('User created successfully', response));
    } catch (error) {
        console.log(error);
        return res
            .status(error.statusCode)
            .json(errorResponse(error.reason, error.errorMessage));
    }
}

// @UPDATE_USER
// @ROUTE @PUT {{URL}}/api/v1/users/:id
// @ACCESS Private (Logged in users only)
async function updateUser(req, res) {
    try {
        const response = await userService.updateUser(req.params.id, req.body);

        return res
            .status(StatusCodes.OK)
            .json(successResponse('User updated successfully', response));
    } catch (error) {
        console.log(error);
        return res
            .status(error.statusCode)
            .json(errorResponse(error.reason, error.errorMessage));
    }
}

// @DELETE_USER
// @ROUTE @DELETE {{URL}}/api/v1/users/:id
// @ACCESS Private (Logged in users only)
async function deleteUser(req, res) {
    try {
        await userService.deleteUser(req.params.id);

        return res
            .status(StatusCodes.OK)
            .json(successResponse('User deleted successfully'));
    } catch (error) {
        console.log(error);
        return res
            .status(error.statusCode)
            .json(errorResponse(error.reason, error.errorMessage));
    }
}

// @REGISTER
// @ROUTE @POST {{URL}}/api/v1/auth/register
// @ACCESS Public
async function registerUser(req, res) {
    try {
        const response = await userService.registerUser(req.body);

        return res
            .status(StatusCodes.CREATED)
            .json(successResponse('User registered successfully', response));
    } catch (error) {
        console.log(error);
        return res
            .status(error.statusCode)
            .json(errorResponse(error.reason, error.errorMessage));
    }
}

// @LOGIN
// @ROUTE @POST {{URL}}/api/v1/auth/login
// @ACCESS Public
async function loginUser(req, res) {
    try {
        const response = await userService.loginUser(req.body.email, req.body.password);

        return res
            .status(StatusCodes.OK)
            .json(successResponse('User logged in successfully', response));
    } catch (error) {
        console.log(error);
        return res
            .status(error.statusCode)
            .json(errorResponse(error.reason, error.errorMessage));
    }
}

module.exports = {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    registerUser,
    loginUser,
};
