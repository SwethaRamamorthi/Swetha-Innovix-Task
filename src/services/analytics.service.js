const { Transaction } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const { TX_TYPES } = require('../utils/constants');

const getDashboardSummary = async () => {
    const transactions = await Transaction.findAll({
        where: { isDeleted: false },
        attributes: [
            [sequelize.fn('SUM', sequelize.literal(`CASE WHEN type = "${TX_TYPES.INCOME}" THEN amount ELSE 0 END`)), 'totalIncome'],
            [sequelize.fn('SUM', sequelize.literal(`CASE WHEN type = "${TX_TYPES.EXPENSE}" THEN amount ELSE 0 END`)), 'totalExpense'],
            [sequelize.fn('COUNT', sequelize.col('id')), 'totalTransactions']
        ],
        raw: true
    });

    const totalIncome = Number(transactions[0]?.totalIncome || 0);
    const totalExpense = Number(transactions[0]?.totalExpense || 0);
    const totalTransactions = Number(transactions[0]?.totalTransactions || 0);

    return {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
        totalTransactions,
        lastUpdated: new Date().toISOString()
    };
};

const getRecentTransactions = async (limit = 5) => {
    return await Transaction.findAll({
        where: { isDeleted: false },
        order: [['date', 'DESC']],
        limit: Number(limit)
    });
};

const getCategoryBreakdown = async () => {
    const breakdown = await Transaction.findAll({
        where: { isDeleted: false, type: TX_TYPES.EXPENSE },
        attributes: [
            'category',
            [sequelize.fn('SUM', sequelize.col('amount')), 'value']
        ],
        group: ['category'],
        raw: true
    });

    const totalExpense = breakdown.reduce((sum, item) => sum + Number(item.value), 0);

    return breakdown.map(item => ({
        label: item.category,
        value: Number(item.value),
        percentage: totalExpense > 0 ? ((Number(item.value) / totalExpense) * 100).toFixed(2) : 0
    }));
};

const getTrends = async () => {
    const trends = await Transaction.findAll({
        where: { isDeleted: false },
        attributes: [
            [sequelize.fn('MONTHNAME', sequelize.col('date')), 'month'],
            [sequelize.fn('SUM', sequelize.literal(`CASE WHEN type = "${TX_TYPES.INCOME}" THEN amount ELSE 0 END`)), 'income'],
            [sequelize.fn('SUM', sequelize.literal(`CASE WHEN type = "${TX_TYPES.EXPENSE}" THEN amount ELSE 0 END`)), 'expense']
        ],
        group: [sequelize.fn('MONTHNAME', sequelize.col('date'))],
        order: [[sequelize.fn('MONTH', sequelize.col('date')), 'ASC']],
        raw: true
    });

    return trends.map(item => ({
        label: item.month.substring(0, 3),
        income: Number(item.income),
        expense: Number(item.expense)
    }));
};

module.exports = {
    getDashboardSummary,
    getRecentTransactions,
    getCategoryBreakdown,
    getTrends
};
