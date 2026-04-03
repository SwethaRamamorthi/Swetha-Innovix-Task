const {
    getDashboardSummary,
    getRecentTransactions,
    getCategoryBreakdown,
    getTrends
} = require('../services/analytics.service');
const asyncHandler = require('../utils/asyncHandler');

const getSummary = asyncHandler(async (req, res) => {
    const summary = await getDashboardSummary();
    res.success(summary, 'Dashboard summary fetched');
});

const getRecent = asyncHandler(async (req, res) => {
    const recent = await getRecentTransactions();
    res.success(recent, 'Recent transactions fetched');
});

const getCategories = asyncHandler(async (req, res) => {
    const breakdown = await getCategoryBreakdown();
    res.success(breakdown, 'Category breakdown fetched');
});

const getAnalysisTrends = asyncHandler(async (req, res) => {
    const trends = await getTrends();
    res.success(trends, 'Trends fetched');
});

module.exports = {
    getSummary,
    getRecent,
    getCategories,
    getAnalysisTrends
};
