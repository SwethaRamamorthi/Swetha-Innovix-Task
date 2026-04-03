# Finance Dashboard Backend

This project was built by Swetha Ramamoorthi. It is a backend system designed for managing financial records and user access levels. It is built using Node.js, Express, and MySQL to ensure reliability and performance. The project focuses on clear API design, secure data handling, and role-based permissions.

## Main Features

The system allows you to manage users and their roles, specifically for Admin, Analyst, and Viewer levels. You can perform full CRUD operations on financial transactions, which include features like income or expense tracking, categorization, and soft deletion for data safety.

I have also included advanced filtering capabilities so you can search through transactions by date, category, or type. For the dashboard itself, the backend provides real-time summary data such as total income, expenses, and net balance, along with categorized breakdowns and monthly trends.

Security is handled through JWT-based authentication and strict input validation using Zod schemas to keep the data consistent and valid.

## Technology Used

The project runs on Node.js and uses the Express framework for routing. Sequelize is used as the ORM to interact with a MySQL database. For security and stability, I have included Bcrypt for password protection, Helmet for secure headers, and rate limiting to prevent abuse.

## Architecture

I structured the project using a modular approach to keep things organized:

- Models: These define the database structure and how different data tables relate to each other.
- Controllers: These handle the incoming requests and decide what response to send back.
- Services: This is where the core logic and database queries live.
- Routes: These map the URL endpoints to their respective controllers.
- Middlewares: These handle background tasks like checking if a user is logged in, verifying roles, and catching errors.
- Validations: These are sets of rules that every incoming piece of data must pass before it is processed.

## API Usage

Authentication
- POST /api/auth/register: Create a new account.
- POST /api/auth/login: Log in to get an access token.

Dashboard Data
- GET /api/dashboard/summary: Shows total income, expenses, and the current balance.
- GET /api/dashboard/recent: Returns the five most recent transactions.
- GET /api/dashboard/categories: Gives a breakdown of spending by category (for Analysts and Admins).
- GET /api/dashboard/trends: Shows monthly financial progress (for Analysts and Admins).

Transactions
- GET /api/transactions: Lists all transactions with support for filtering and paging.
- POST /api/transactions: Allows Analysts or Admins to add a new record.
- PATCH /api/transactions/:id: Allows Admins to update an existing record.
- DELETE /api/transactions/:id: Allows Admins to remove a record safely.

User Management
- GET /api/users: View a list of everyone registered (Admin only).
- PATCH /api/users/:id/status: Change if a user is active or blocked (Admin only).

## How to Set Up

First, make sure you have Node.js and a MySQL server installed on your machine.

Start by creating a .env file in the root folder. You will need to add your own details for the port, database connection, and a secret key for the authentication tokens.

Once your configuration is ready, install the project dependencies by running:
npm install

After the installation is complete, you can start the server with:
npm start

When you run this for the first time, the system will automatically set up the database tables for you. It will also create three initial users with the password "password123":
- admin@finance.com (Admin)
- analyst@finance.com (Analyst)
- viewer@finance.com (Viewer)

## Design Decisions

I chose to use soft deletes for transactions, meaning records are hidden rather than permanently removed, which is a standard practice in finance for keeping an audit trail. The dashboard summaries are calculated directly from the database to ensure the numbers are always accurate and up to date. I also ensured the system is ready for growth by using proper database indexing on frequently searched fields like dates and categories.
