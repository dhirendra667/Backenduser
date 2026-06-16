const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/index');
const { User } = require('../src/models/index');

// Generate a real JWT so isLoggedIn middleware passes without mocking
const TEST_TOKEN = jwt.sign(
    { id: 1, email: 'test@example.com' },
    process.env.JWT_SECRET || 'test_secret',
    { expiresIn: '1d' }
);
const AUTH_HEADER = `Bearer ${TEST_TOKEN}`;

// Mock user object returned by the DB
const mockUser = {
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    password: undefined,
    save: jest.fn().mockResolvedValue(true),
    destroy: jest.fn().mockResolvedValue(true),
    changed: jest.fn().mockReturnValue(false),
};

// Override User model methods before each test so we don't hit a real DB
beforeEach(() => {
    User.findAndCountAll = jest.fn().mockResolvedValue({ count: 1, rows: [mockUser] });
    User.findByPk = jest.fn().mockResolvedValue(mockUser);
    User.findOne = jest.fn().mockResolvedValue(null); // No duplicate email by default
    User.create = jest.fn().mockResolvedValue(mockUser);
    User.destroy = jest.fn().mockResolvedValue(1);
});

// ============================================================
// GET /api/v1/users
// ============================================================
describe('GET /api/v1/users', () => {
    it('should return all users with pagination', async () => {
        const res = await request(app)
            .get('/api/v1/users')
            .set('Authorization', AUTH_HEADER);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('users');
        expect(res.body.data).toHaveProperty('pagination');
    });
});

// ============================================================
// GET /api/v1/users/:id
// ============================================================
describe('GET /api/v1/users/:id', () => {
    it('should return a user by id', async () => {
        const res = await request(app)
            .get('/api/v1/users/1')
            .set('Authorization', AUTH_HEADER);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('id');
    });

    it('should return 404 if user not found', async () => {
        User.findByPk = jest.fn().mockResolvedValue(null);

        const res = await request(app)
            .get('/api/v1/users/999')
            .set('Authorization', AUTH_HEADER);

        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
    });
});

// ============================================================
// POST /api/v1/users
// ============================================================
describe('POST /api/v1/users', () => {
    it('should create a new user', async () => {
        const res = await request(app)
            .post('/api/v1/users')
            .set('Authorization', AUTH_HEADER)
            .send({ name: 'New User', email: 'new@example.com', password: 'pass1234' });

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.message).toBe('User created successfully');
    });

    it('should return 400 if name is missing', async () => {
        const res = await request(app)
            .post('/api/v1/users')
            .set('Authorization', AUTH_HEADER)
            .send({ email: 'no-name@example.com', password: 'pass1234' });

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('should return 400 if email is invalid', async () => {
        const res = await request(app)
            .post('/api/v1/users')
            .set('Authorization', AUTH_HEADER)
            .send({ name: 'Test', email: 'not-an-email', password: 'pass1234' });

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('should return 409 if email already exists', async () => {
        // Simulate a Sequelize unique constraint error
        User.create = jest.fn().mockRejectedValue({
            name: 'SequelizeUniqueConstraintError',
            errors: [{ message: 'Email already exists' }],
        });

        const res = await request(app)
            .post('/api/v1/users')
            .set('Authorization', AUTH_HEADER)
            .send({ name: 'Dup User', email: 'test@example.com', password: 'pass1234' });

        expect(res.status).toBe(409);
        expect(res.body.success).toBe(false);
    });
});

// ============================================================
// PUT /api/v1/users/:id
// ============================================================
describe('PUT /api/v1/users/:id', () => {
    it('should update a user', async () => {
        const res = await request(app)
            .put('/api/v1/users/1')
            .set('Authorization', AUTH_HEADER)
            .send({ name: 'Updated Name' });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });

    it('should return 400 if no fields provided', async () => {
        const res = await request(app)
            .put('/api/v1/users/1')
            .set('Authorization', AUTH_HEADER)
            .send({});

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('should return 404 if user not found', async () => {
        User.findByPk = jest.fn().mockResolvedValue(null);

        const res = await request(app)
            .put('/api/v1/users/999')
            .set('Authorization', AUTH_HEADER)
            .send({ name: 'Ghost' });

        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
    });
});

// ============================================================
// DELETE /api/v1/users/:id
// ============================================================
describe('DELETE /api/v1/users/:id', () => {
    it('should delete a user', async () => {
        const res = await request(app)
            .delete('/api/v1/users/1')
            .set('Authorization', AUTH_HEADER);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });

    it('should return 404 if user not found', async () => {
        User.destroy = jest.fn().mockResolvedValue(0);

        const res = await request(app)
            .delete('/api/v1/users/999')
            .set('Authorization', AUTH_HEADER);

        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
    });
});

// ============================================================
// POST /api/v1/auth/register
// ============================================================
describe('POST /api/v1/auth/register', () => {
    it('should register a new user and return a token', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send({ name: 'Dhiru', email: 'dhiru@example.com', password: 'pass1234' });

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('token');
    });

    it('should return 400 if password is too short', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send({ name: 'Dhiru', email: 'dhiru@example.com', password: '123' });

        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('should return 409 if email already exists', async () => {
        User.findOne = jest.fn().mockResolvedValue(mockUser);

        const res = await request(app)
            .post('/api/v1/auth/register')
            .send({ name: 'Dhiru', email: 'dhiru@example.com', password: 'pass1234' });

        expect(res.status).toBe(409);
        expect(res.body.success).toBe(false);
    });
});

// ============================================================
// POST /api/v1/auth/login
// ============================================================
describe('POST /api/v1/auth/login', () => {
    it('should login and return a token', async () => {
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('pass1234', 10);

        User.findOne = jest.fn().mockResolvedValue({ ...mockUser, password: hashedPassword });

        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: 'dhiru@example.com', password: 'pass1234' });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('token');
    });

    it('should return 404 if user does not exist', async () => {
        User.findOne = jest.fn().mockResolvedValue(null);

        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: 'wrong@example.com', password: 'pass1234' });

        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
    });

    it('should return 401 if password is wrong', async () => {
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('correctpassword', 10);

        User.findOne = jest.fn().mockResolvedValue({ ...mockUser, password: hashedPassword });

        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: 'dhiru@example.com', password: 'wrongpassword' });

        expect(res.status).toBe(401);
        expect(res.body.success).toBe(false);
    });
});
