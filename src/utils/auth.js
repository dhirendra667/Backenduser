const jwt = require('jsonwebtoken');

const { JWT_SECRET, JWT_EXPIRY } = require('../config/server_config');
const UnauthorizedError = require('../errors/unauthorized_error');

// Generates a JWT token with the given payload
function generateJWT(payload) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

// Verifies a JWT token and returns the decoded payload
// Throws UnauthorizedError if token is invalid or expired
function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new UnauthorizedError();
    }
}

module.exports = {
    generateJWT,
    verifyToken,
};
