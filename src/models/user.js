const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

const sequelize = require('../config/db_config');

// User model definition
// Maps to the "Users" table in PostgreSQL
// Password is hashed before saving using a beforeCreate hook
const User = sequelize.define(
    'User',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: {
                    msg: 'Name cannot be empty',
                },
            },
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: {
                msg: 'Email already exists',
            },
            validate: {
                isEmail: {
                    msg: 'Please provide a valid email address',
                },
                notEmpty: {
                    msg: 'Email cannot be empty',
                },
            },
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                len: {
                    args: [8, 255],
                    msg: 'Password must be at least 8 characters',
                },
            },
        },
    },
    {
        // Sequelize automatically adds createdAt and updatedAt
        timestamps: true,
        hooks: {
            // Hash the password before a new user is created
            // If password is not modified we skip hashing
            beforeCreate: async (user) => {
                user.password = await bcrypt.hash(user.password, 10);
            },
            // Hash the password before an existing user is updated
            beforeUpdate: async (user) => {
                if (user.changed('password')) {
                    user.password = await bcrypt.hash(user.password, 10);
                }
            },
        },
    }
);

module.exports = User;
