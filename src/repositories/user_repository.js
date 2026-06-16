const { Op } = require('sequelize');

const { User } = require('../models/index');

// UserRepository is responsible for all direct database interactions
// No business logic lives here — only raw Sequelize calls
class UserRepository {

    // Fetch all users with pagination support
    async getAllUsers(limit, offset) {
        try {
            const response = await User.findAndCountAll({
                attributes: { exclude: ['password'] }, // Never expose password
                limit,
                offset,
                order: [['createdAt', 'DESC']], // Latest users first
            });
            return response;
        } catch (error) {
            console.log('UserRepository: getAllUsers', error);
            throw error;
        }
    }

    // Fetch a single user by their primary key
    async getUserById(id) {
        try {
            const response = await User.findByPk(id, {
                attributes: { exclude: ['password'] },
            });
            return response;
        } catch (error) {
            console.log('UserRepository: getUserById', error);
            throw error;
        }
    }

    // Fetch a single user by their email address (used in auth)
    async getUserByEmail(email) {
        try {
            const response = await User.findOne({ where: { email } });
            return response;
        } catch (error) {
            console.log('UserRepository: getUserByEmail', error);
            throw error;
        }
    }

    // Create a new user record in the database
    async createUser(data) {
        try {
            const response = await User.create(data);
            return response;
        } catch (error) {
            console.log('UserRepository: createUser', error);
            throw error;
        }
    }

    // Update an existing user by their id
    // Op.ne ensures we do not flag the same user's email as duplicate
    async updateUser(id, data) {
        try {
            const user = await User.findByPk(id);
            if (!user) return null;

            // If email is being changed, check it is not taken by another user
            if (data.email && data.email !== user.email) {
                const emailTaken = await User.findOne({
                    where: { email: data.email, id: { [Op.ne]: id } },
                });
                if (emailTaken) return 'EMAIL_TAKEN';
            }

            if (data.name) user.name = data.name;
            if (data.email) user.email = data.email;

            await user.save();
            user.password = undefined; // Do not expose password in response
            return user;
        } catch (error) {
            console.log('UserRepository: updateUser', error);
            throw error;
        }
    }

    // Delete a user by their id
    async deleteUser(id) {
        try {
            const response = await User.destroy({ where: { id } });
            return response; // Returns 1 if deleted, 0 if not found
        } catch (error) {
            console.log('UserRepository: deleteUser', error);
            throw error;
        }
    }
}

module.exports = UserRepository;
