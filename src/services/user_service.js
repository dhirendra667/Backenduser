const bcrypt = require('bcryptjs');

const { generateJWT } = require('../utils/auth');

const BadRequestError = require('../errors/bad_request_error');
const ConflictError = require('../errors/conflict_error');
const NotFoundError = require('../errors/not_found_error');
const UnauthorizedError = require('../errors/unauthorized_error');
const InternalServerError = require('../errors/internal_server_error');

// UserService handles all business logic for user operations
// It uses UserRepository for DB access and throws typed errors
class UserService {

    constructor(repository) {
        this.repository = repository;
    }

    // Get all users — supports pagination via page and limit
    async getAllUsers(page, limit) {
        try {
            const offset = (page - 1) * limit;
            const { count, rows } = await this.repository.getAllUsers(limit, offset);

            return {
                pagination: {
                    totalUsers: count,
                    totalPages: Math.ceil(count / limit),
                    currentPage: page,
                    limit,
                },
                users: rows,
            };
        } catch (error) {
            console.log('UserService: getAllUsers', error);
            throw new InternalServerError();
        }
    }

    // Get a single user by id — throws NotFoundError if not found
    async getUserById(id) {
        try {
            const user = await this.repository.getUserById(id);

            // If no user found with this id throw a 404
            if (!user) {
                console.log('UserService: getUserById', id, 'not found');
                throw new NotFoundError('User', 'id', id);
            }

            return user;
        } catch (error) {
            if (error.name === 'NotFoundError') throw error;
            console.log('UserService: getUserById', error);
            throw new InternalServerError();
        }
    }

    // Create a new user — throws ConflictError if email already exists
    async createUser(data) {
        try {
            const user = await this.repository.createUser(data);

            // Do not expose password in the response
            user.password = undefined;
            return user;
        } catch (error) {
            console.log('UserService: createUser', error.name);

            // Sequelize throws this when a unique constraint (email) is violated
            if (error.name === 'SequelizeUniqueConstraintError') {
                throw new ConflictError('User', error.errors[0].message);
            }

            // Sequelize throws this when model-level validation fails
            if (error.name === 'SequelizeValidationError') {
                const reason = error.errors.map((e) => e.message);
                throw new BadRequestError(error.errors[0].path, true, reason);
            }

            throw new InternalServerError();
        }
    }

    // Update an existing user — throws NotFoundError or ConflictError as needed
    async updateUser(id, data) {
        try {
            const result = await this.repository.updateUser(id, data);

            // Repository returns null if the user does not exist
            if (!result) {
                console.log('UserService: updateUser', id, 'not found');
                throw new NotFoundError('User', 'id', id);
            }

            // Repository returns this string if the new email is already taken
            if (result === 'EMAIL_TAKEN') {
                throw new ConflictError('User', 'Email already in use by another user');
            }

            return result;
        } catch (error) {
            if (error.name === 'NotFoundError' || error.name === 'ConflictError') throw error;
            console.log('UserService: updateUser', error);
            throw new InternalServerError();
        }
    }

    // Delete a user — throws NotFoundError if no user exists with that id
    async deleteUser(id) {
        try {
            const deleted = await this.repository.deleteUser(id);

            // destroy() returns 0 if no row was deleted meaning user was not found
            if (!deleted) {
                console.log('UserService: deleteUser', id, 'not found');
                throw new NotFoundError('User', 'id', id);
            }

            return deleted;
        } catch (error) {
            if (error.name === 'NotFoundError') throw error;
            console.log('UserService: deleteUser', error);
            throw new InternalServerError();
        }
    }

    // Register a new user — returns a JWT token on success
    async registerUser(data) {
        try {
            // Check if the email is already registered
            const existingUser = await this.repository.getUserByEmail(data.email);

            if (existingUser) {
                throw new ConflictError('User', 'Email already exists');
            }

            const user = await this.repository.createUser(data);
            const token = generateJWT({ id: user.id, email: user.email });

            user.password = undefined; // Do not expose password in the response
            return { user, token };
        } catch (error) {
            if (error.name === 'ConflictError') throw error;

            if (error.name === 'SequelizeValidationError') {
                const reason = error.errors.map((e) => e.message);
                throw new BadRequestError(error.errors[0].path, true, reason);
            }

            console.log('UserService: registerUser', error);
            throw new InternalServerError();
        }
    }

    // Login user — validates credentials and returns a JWT token
    async loginUser(email, password) {
        try {
            // Find the user by email
            const user = await this.repository.getUserByEmail(email);

            // If no user found with this email throw a 404
            if (!user) {
                console.log('UserService: loginUser', email, 'not found');
                throw new NotFoundError('User', 'email', email);
            }

            // Compare the plain password with the hashed password in DB
            const doesPasswordMatch = await bcrypt.compare(password, user.password);

            if (!doesPasswordMatch) {
                throw new UnauthorizedError();
            }

            // Generate and return the JWT token
            const token = generateJWT({ id: user.id, email: user.email });

            user.password = undefined; // Do not expose password in the response
            return { user, token };
        } catch (error) {
            if (error.name === 'NotFoundError' || error.name === 'UnauthorizedError') throw error;
            console.log('UserService: loginUser', error);
            throw new InternalServerError();
        }
    }
}

module.exports = UserService;
