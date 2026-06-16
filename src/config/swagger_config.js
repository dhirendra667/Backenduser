const swaggerJsdoc = require('swagger-jsdoc');

const { PORT } = require('./server_config');

// Swagger definition - all API metadata lives here
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Users REST API',
            version: '1.0.0',
            description:
                'A RESTful API built with Node.js, Express, Sequelize and PostgreSQL. Supports full CRUD on Users with JWT authentication and pagination.',
        },
        servers: [
            {
                url: `http://localhost:${PORT}/api/v1`,
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                // JWT is passed as Authorization: Bearer <token>
                BearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        name: { type: 'string', example: 'Dhiru' },
                        email: { type: 'string', example: 'dhiru@example.com' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                RegisterBody: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string', example: 'Dhiru' },
                        email: { type: 'string', example: 'dhiru@example.com' },
                        password: { type: 'string', example: 'pass1234' },
                    },
                },
                LoginBody: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', example: 'dhiru@example.com' },
                        password: { type: 'string', example: 'pass1234' },
                    },
                },
                CreateUserBody: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string', example: 'Test User' },
                        email: { type: 'string', example: 'test@example.com' },
                        password: { type: 'string', example: 'pass1234' },
                    },
                },
                UpdateUserBody: {
                    type: 'object',
                    properties: {
                        name: { type: 'string', example: 'Updated Name' },
                        email: { type: 'string', example: 'updated@example.com' },
                    },
                },
                SuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: { type: 'string', example: 'Operation successful' },
                        data: { type: 'object' },
                        error: { type: 'object', example: {} },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string', example: 'Something went wrong' },
                        data: { type: 'object', example: {} },
                        error: { type: 'object' },
                    },
                },
            },
        },
        // Swagger docs for each route are defined inline using @swagger JSDoc tags
        // in the route files under src/routes/v1/
        paths: {
            '/auth/register': {
                post: {
                    summary: 'Register a new user',
                    tags: ['Auth'],
                    requestBody: { required: true, content: { 'application/json': { schema: { '$ref': '#/components/schemas/RegisterBody' } } } },
                    responses: {
                        201: { description: 'User registered successfully' },
                        400: { description: 'Validation error' },
                        409: { description: 'Email already exists' },
                    },
                },
            },
            '/auth/login': {
                post: {
                    summary: 'Login and receive a JWT token',
                    tags: ['Auth'],
                    requestBody: { required: true, content: { 'application/json': { schema: { '$ref': '#/components/schemas/LoginBody' } } } },
                    responses: {
                        200: { description: 'Logged in successfully' },
                        401: { description: 'Invalid credentials' },
                    },
                },
            },
            '/users': {
                get: {
                    summary: 'Get all users with pagination',
                    tags: ['Users'],
                    security: [{ BearerAuth: [] }],
                    parameters: [
                        { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
                        { in: 'query', name: 'limit', schema: { type: 'integer', default: 10 } },
                    ],
                    responses: { 200: { description: 'Users fetched successfully' }, 401: { description: 'Unauthorized' } },
                },
                post: {
                    summary: 'Create a new user',
                    tags: ['Users'],
                    security: [{ BearerAuth: [] }],
                    requestBody: { required: true, content: { 'application/json': { schema: { '$ref': '#/components/schemas/CreateUserBody' } } } },
                    responses: { 201: { description: 'User created successfully' }, 400: { description: 'Validation error' }, 409: { description: 'Email already exists' } },
                },
            },
            '/users/{id}': {
                get: {
                    summary: 'Get a user by id',
                    tags: ['Users'],
                    security: [{ BearerAuth: [] }],
                    parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
                    responses: { 200: { description: 'User fetched successfully' }, 404: { description: 'User not found' } },
                },
                put: {
                    summary: 'Update a user by id',
                    tags: ['Users'],
                    security: [{ BearerAuth: [] }],
                    parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
                    requestBody: { required: true, content: { 'application/json': { schema: { '$ref': '#/components/schemas/UpdateUserBody' } } } },
                    responses: { 200: { description: 'User updated successfully' }, 404: { description: 'User not found' } },
                },
                delete: {
                    summary: 'Delete a user by id',
                    tags: ['Users'],
                    security: [{ BearerAuth: [] }],
                    parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
                    responses: { 200: { description: 'User deleted successfully' }, 404: { description: 'User not found' } },
                },
            },
        },
    },
    apis: [], // All docs are defined above in paths, not in route files
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
