// Email regex — matches standard email format
const emailRegex =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

// Validation rules for POST /auth/register
// Each rule has the field name, a check function and a message
const registerValidator = [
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

// Validation rules for POST /auth/login
const loginValidator = [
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
];

module.exports = {
    registerValidator,
    loginValidator,
};
