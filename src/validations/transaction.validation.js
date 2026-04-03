const { z } = require('zod');

const createTransactionSchema = z.object({
  amount: z.number().positive('Amount must be greater than zero'),
  type: z.enum(['income', 'expense']),
  category: z.string().min(1, 'Category is required'),
  date: z.string().datetime({ message: 'Invalid ISO date string' }).optional(),
  notes: z.string().max(255, 'Notes are too long').optional()
});

const updateTransactionSchema = z.object({
  amount: z.number().positive('Amount must be greater than zero').optional(),
  type: z.enum(['income', 'expense']).optional(),
  category: z.string().min(1, 'Category is required').optional(),
  date: z.string().datetime({ message: 'Invalid ISO date string' }).optional(),
  notes: z.string().max(255, 'Notes are too long').optional(),
  isDeleted: z.boolean().optional()
});

module.exports = {
  createTransactionSchema,
  updateTransactionSchema
};
