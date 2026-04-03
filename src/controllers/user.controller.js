const { User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const { USER_STATUS } = require('../utils/constants');

const getUsers = asyncHandler(async (req, res) => {
    const users = await User.findAll({ attributes: { exclude: ['password'] } });
    res.success(users, 'Users fetched successfully');
});

const updateUserStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;

    if (!Object.values(USER_STATUS).includes(status)) {
        return res.error('Invalid status value', 400);
    }

    const user = await User.findByPk(req.params.id);
    if (!user) return res.error('User not found', 404);

    await user.update({ status });
    res.success(null, `User status updated to ${status}`);
});

module.exports = {
    getUsers,
    updateUserStatus
};
