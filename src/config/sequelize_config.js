const { DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT } = require('./server_config');

// This config is used by Sequelize CLI to run migrations and seeders
// It reads from the same .env variables as the app itself
module.exports = {
    development: {
        username: DB_USER,
        password: DB_PASSWORD,
        database: DB_NAME,
        host: DB_HOST,
        port: DB_PORT,
        dialect: 'postgres',
    },
    production: {
        username: DB_USER,
        password: DB_PASSWORD,
        database: DB_NAME,
        host: DB_HOST,
        port: DB_PORT,
        dialect: 'postgres',
    }
};
