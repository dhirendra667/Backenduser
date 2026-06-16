const { StatusCodes, ReasonPhrases } = require('http-status-codes');

const { verifyToken } = require('../utils/auth');
const errorResponse = require('../utils/error_response');

// Middleware to check if the user is logged in
// Extracts the JWT from Authorization header (Bearer token)
// On success it attaches the decoded payload to req.user
function isLoggedIn(req, res, next) {
    try {
        // Extracting token from Authorization header
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

        // If no token send unauthorized response
        if (!token) {
            return res
                .status(StatusCodes.UNAUTHORIZED)
                .json(errorResponse(ReasonPhrases.UNAUTHORIZED, 'No token provided, please login to continue'));
        }

        // verifyToken will throw UnauthorizedError if token is invalid or expired
        const decoded = verifyToken(token);

        // Store decoded payload in req.user so controllers can access it
        req.user = decoded;

        // Do not forget to call next otherwise the flow of execution will not be passed further
        next();
    } catch (error) {
        console.log('auth_middleware: isLoggedIn', error.message);
        return res
            .status(error.statusCode || StatusCodes.UNAUTHORIZED)
            .json(errorResponse(ReasonPhrases.UNAUTHORIZED, error.errorMessage || 'Unauthorized, please login to continue'));
    }
}

module.exports = {
    isLoggedIn,
};
