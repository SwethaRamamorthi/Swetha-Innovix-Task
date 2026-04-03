const { formatResponse } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
    let statusCode = err.status || 500;
    let message = err.message || 'Internal Server Error';
    let errors = null;

    if (err.name === 'SequelizeUniqueConstraintError') {
        statusCode = 400;
        message = 'Duplicate field value entered';
        errors = err.errors.map(e => ({ field: e.path, message: e.message }));
    }

    if (err.name === 'SequelizeValidationError') {
        statusCode = 400;
        message = 'Validation Error';
        errors = err.errors.map(e => ({ field: e.path, message: e.message }));
    }

    if (err.name === 'ZodError') {
        statusCode = 400;
        message = 'Validation Error';
        errors = err.errors;
    }

    res.status(statusCode).json(
        formatResponse(
            false, 
            message, 
            null, 
            process.env.NODE_ENV === 'development' ? (errors || err.stack) : errors
        )
    );
};

module.exports = errorHandler;
