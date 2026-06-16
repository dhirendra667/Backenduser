const app = require('./index');
const sequelize = require('./config/db_config');
const { PORT } = require('./config/server_config');

async function startServer() {
    try {
        // Verify the database connection is working
        await sequelize.authenticate();
        console.log('Connected to PostgreSQL via Sequelize');
        console.log('Run "npm run db:migrate" to apply migrations if not done yet');

        app.listen(PORT, () => {
            console.log(`App is running at http://localhost:${PORT}`);
            console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
        });
    } catch (error) {
        console.log('Database connection failed:', error.message);
        process.exit(1);
    }
}

startServer();
