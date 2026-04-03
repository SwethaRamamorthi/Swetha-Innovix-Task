const { Transaction, User } = require('../models');
const { Op } = require('sequelize');

const getAllTransactions = async (filters = {}, pagination = { page: 1, limit: 10 }) => {
    const { type, category, startDate, endDate, search, sortBy = 'date', order = 'DESC' } = filters;
    const where = { isDeleted: false };

    if (type) where.type = type;
    if (category) where.category = category;
    
    if (startDate && endDate) {
        where.date = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }

    if (search) {
        where[Op.or] = [
            { category: { [Op.like]: `%${search}%` } },
            { notes: { [Op.like]: `%${search}%` } }
        ];
    }

    const { count, rows } = await Transaction.findAndCountAll({
        where,
        order: [[sortBy, order]],
        limit: Number(pagination.limit),
        offset: (Number(pagination.page) - 1) * Number(pagination.limit),
        include: [{
            model: User,
            as: 'creator',
            attributes: ['id', 'name', 'email']
        }]
    });

    return {
        total: count,
        page: Number(pagination.page),
        limit: Number(pagination.limit),
        data: rows
    };
};

const createTransaction = async (data, userId) => {
    return await Transaction.create({ ...data, createdBy: userId, isDeleted: false });
};

const updateTransaction = async (id, data) => {
    const transaction = await Transaction.findByPk(id);
    if (!transaction) return null;
    return await transaction.update(data);
};

const deleteTransaction = async (id) => {
    const transaction = await Transaction.findByPk(id);
    if (!transaction) return false;
    await transaction.update({ isDeleted: true });
    return true;
};

module.exports = {
    getAllTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
};
