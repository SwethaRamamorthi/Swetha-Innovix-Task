const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'finance_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

const seedInitialData = async () => {
    try {
        const { User } = require('../models');
        const userCount = await User.count();
        
        if (userCount === 0) {
            await User.bulkCreate([
                { name: 'Admin Swetha', email: 'admin@finance.com', password: 'password123', role: 'Admin', status: 'ACTIVE' },
                { name: 'Analyst User', email: 'analyst@finance.com', password: 'password123', role: 'Analyst', status: 'ACTIVE' },
                { name: 'Viewer User', email: 'viewer@finance.com', password: 'password123', role: 'Viewer', status: 'ACTIVE' }
            ], { individualHooks: true });
        }
    } catch (error) {
    }
};

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    await seedInitialData();
  } catch (error) {
  }
};

module.exports = { sequelize, connectDB };
