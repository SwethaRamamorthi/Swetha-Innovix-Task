const { formatResponse } = require('../utils/response');

const responseMiddleware = (req, res, next) => {
    res.success = (data, message = 'Success', statusCode = 200) => {
        return res.status(statusCode).json(formatResponse(true, message, data));
    };

    res.error = (message = 'Error', statusCode = 400, details = null) => {
        return res.status(statusCode).json(formatResponse(false, message, null, details));
    };

    next();
};

module.exports = responseMiddleware;
