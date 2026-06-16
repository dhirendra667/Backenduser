const { StatusCodes, ReasonPhrases } = require('http-status-codes');

const errorResponse = require('../utils/error_response');

const { registerValidator, loginValidator } = require('../validators/auth_validator');
const { createUserValidator, updateUserValidator } = require('../validators/user_validator');

// Generic validation runner
// Takes a list of validator rules and checks them against req.body
// On first failure it sends a 400 and stops the request from going further
function runValidation(rules) {
    return (req, res, next) => {
        for (const rule of rules) {
            const fieldValue = req.body[rule.field];

            // Pass the full body as second arg so cross-field rules can access it
            if (rule.check(fieldValue, req.body)) {
                return res
                    .status(StatusCodes.BAD_REQUEST)
                    .json(errorResponse(ReasonPhrases.BAD_REQUEST, rule.message));
            }
        }

        // All rules passed, continue to the next middleware or controller
        next();
    };
}

// Validation middleware for POST /auth/register
const validateRegister = runValidation(registerValidator);

// Validation middleware for POST /auth/login
const validateLogin = runValidation(loginValidator);

// Validation middleware for POST /users (create)
const validateCreateUser = runValidation(createUserValidator);

// Validation middleware for PUT /users/:id (update)
const validateUpdateUser = runValidation(updateUserValidator);

module.exports = {
    validateRegister,
    validateLogin,
    validateCreateUser,
    validateUpdateUser,
};
