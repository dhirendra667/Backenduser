// Email regex — matches standard email format
const emailRegex =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

// Validation rules for POST /users (create)
const createUserValidator = [
    {
        field: 'name',
        check: (val) => !val || !val.trim(),
        message: 'name is missing from the request body',
    },
    {
        field: 'email',
        check: (val) => !val,
        message: 'email is missing from the request body',
    },
    {
        field: 'email',
        check: (val) => val && !emailRegex.test(val),
        message: 'email is invalid in the request',
    },
    {
        field: 'password',
        check: (val) => !val,
        message: 'password is missing from the request body',
    },
    {
        field: 'password',
        check: (val) => val && val.length < 8,
        message: 'password must be at least 8 characters',
    },
];

// Validation rules for PUT /users/:id (update)
// At least one field must be present; if provided, it must be valid
const updateUserValidator = [
    {
        // Custom rule — at least one of name or email must be provided
        field: 'body',
        check: (_val, body) => !body.name && !body.email,
        message: 'Please provide at least one field to update (name or email)',
    },
    {
        field: 'name',
        check: (val) => val !== undefined && !val.trim(),
        message: 'name cannot be empty',
    },
    {
        field: 'email',
        check: (val) => val !== undefined && !emailRegex.test(val),
        message: 'email is invalid in the request',
    },
];

module.exports = {
    createUserValidator,
    updateUserValidator,
};
