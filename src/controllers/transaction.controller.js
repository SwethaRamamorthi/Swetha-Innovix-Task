const {
    getAllTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
} = require('../services/transaction.service');
const asyncHandler = require('../utils/asyncHandler');

const getTransactions = asyncHandler(async (req, res) => {
    const filters = {
        type: req.query.type,
        category: req.query.category,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
        search: req.query.search,
        sortBy: req.query.sortBy,
        order: req.query.order
    };
    
    const pagination = {
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 10
    };

    const result = await getAllTransactions(filters, pagination);
    res.success(result, 'Transactions fetched successfully');
});

const addTransaction = asyncHandler(async (req, res) => {
    const transaction = await createTransaction(req.body, req.user.id);
    res.success(transaction, 'Transaction added successfully', 201);
});

const editTransaction = asyncHandler(async (req, res) => {
    const updated = await updateTransaction(req.params.id, req.body);
    if (!updated) return res.error('Transaction not found', 404);
    res.success(updated, 'Transaction updated successfully');
});

const removeTransaction = asyncHandler(async (req, res) => {
    const success = await deleteTransaction(req.params.id);
    if (!success) return res.error('Transaction not found', 404);
    res.success(null, 'Transaction deleted successfully');
});

module.exports = {
    getTransactions,
    addTransaction,
    editTransaction,
    removeTransaction
};
