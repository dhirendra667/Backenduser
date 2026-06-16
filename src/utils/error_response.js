// Standard error response shape for all failed API responses
function errorResponse(reasonPhrase, error) {
    return {
        success: false,
        data: {},
        message: reasonPhrase,
        error: error,
    };
}

module.exports = errorResponse;
