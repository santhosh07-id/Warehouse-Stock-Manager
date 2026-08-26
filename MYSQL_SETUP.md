# Warehouse Management System - MySQL Setup

## 1. Install MySQL 8.0
Make sure the MySQL server is running.

## 2. Configure `.env`
Replace `your_mysql_password` with your MySQL root password.

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=warehouse_management
API_PORT=5000
```

## 3. Install dependencies
From the project root:

```powershell
npm install
```

The project uses `mysql2` for the Node.js-to-MySQL connection. It does not require Express.

## 4. Start the MySQL API
In terminal 1:

```powershell
npm run server
```

The server creates the `warehouse_management` database and required tables automatically. If the Products table is empty, it also inserts the sample products and suppliers.

## 5. Start the React application
In terminal 2:

```powershell
npm start
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## Optional: create tables manually
You can also run `database.sql` in MySQL Workbench. The Node server still handles the data API.

## Data flow

React UI -> Vite `/api` proxy -> Node.js API -> MySQL -> React UI

Products, stock movements, suppliers, and purchase orders are persisted in MySQL.
