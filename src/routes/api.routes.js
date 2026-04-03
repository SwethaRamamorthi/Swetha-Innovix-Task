const express = require('express');
const router = express.Router();
const { authMiddleware, authorize } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { createTransactionSchema, updateTransactionSchema } = require('../validations/transaction.validation');

const {
    getTransactions,
    addTransaction,
    editTransaction,
    removeTransaction
} = require('../controllers/transaction.controller');

const {
    getSummary,
    getRecent,
    getCategories,
    getAnalysisTrends
} = require('../controllers/dashboard.controller');

router.get('/dashboard/summary', authMiddleware, getSummary);
router.get('/dashboard/recent', authMiddleware, getRecent);
router.get('/dashboard/categories', authMiddleware, authorize(['Analyst', 'Admin']), getCategories);
router.get('/dashboard/trends', authMiddleware, authorize(['Analyst', 'Admin']), getAnalysisTrends);

router.get('/transactions', authMiddleware, getTransactions);
router.post('/transactions', authMiddleware, authorize(['Analyst', 'Admin']), validate(createTransactionSchema), addTransaction);
router.patch('/transactions/:id', authMiddleware, authorize(['Admin']), validate(updateTransactionSchema), editTransaction);
router.delete('/transactions/:id', authMiddleware, authorize(['Admin']), removeTransaction);

module.exports = router;
