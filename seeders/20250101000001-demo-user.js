'use strict';

const bcrypt = require('bcryptjs');

// Seeder: demo-user
// Inserts a demo user into the Users table for testing
// Run with: npm run db:seed
// Undo with: npm run db:seed:undo

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface) {
        // Hash the password before inserting — same as model's beforeCreate hook
        const hashedPassword = await bcrypt.hash('demo1234', 10);

        await queryInterface.bulkInsert('Users', [
            {
                name: 'Demo User',
                email: 'demo@example.com',
                password: hashedPassword,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        ]);
    },

    async down(queryInterface) {
        // Removes all seeded rows from Users table
        await queryInterface.bulkDelete('Users', { email: 'demo@example.com' });
    },
};
