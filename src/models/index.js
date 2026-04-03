const User = require('./user.model');
const Transaction = require('./transaction.model');

User.hasMany(Transaction, { foreignKey: 'createdBy', as: 'transactions' });
Transaction.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

module.exports = {
    User,
    Transaction
};
