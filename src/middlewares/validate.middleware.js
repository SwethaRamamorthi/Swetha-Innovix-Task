const { formatResponse } = require('../utils/response');

/**
 * Middleware for Zod validation
 * @param {import('zod').ZodSchema} schema 
 */
const validate = (schema) => (req, res, next) => {
  try {
    const validated = schema.parse(req.body);
    req.body = validated;
    next();
  } catch (error) {
    const errors = error.errors.map(err => ({
      field: err.path.join('.'),
      message: err.message
    }));
    return res.status(400).json(formatResponse(false, 'Validation Error', null, errors));
  }
};

module.exports = validate;
