CREATE DATABASE IF NOT EXISTS warehouse_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE warehouse_management;

-- The Node.js server also creates these tables automatically.
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  sku VARCHAR(80) NOT NULL UNIQUE,
  category VARCHAR(100) NOT NULL,
  unit_cost DECIMAL(12,2) NOT NULL,
  selling_price DECIMAL(12,2) NOT NULL,
  current_stock INT NOT NULL DEFAULT 0,
  reorder_point INT NOT NULL DEFAULT 0,
  max_stock_level INT NOT NULL DEFAULT 0,
  lead_time_days INT NOT NULL DEFAULT 0,
  annual_demand INT NOT NULL DEFAULT 0,
  ordering_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
  holding_cost_percent DECIMAL(8,2) NOT NULL DEFAULT 0,
  supplier_id VARCHAR(50), location VARCHAR(100), batch_number VARCHAR(100), expiry_date DATE NULL,
  created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL
);
CREATE TABLE IF NOT EXISTS suppliers (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  contact VARCHAR(150), email VARCHAR(150), phone VARCHAR(50),
  lead_time INT NOT NULL DEFAULT 0, rating DECIMAL(3,1) NOT NULL DEFAULT 5
);
CREATE TABLE IF NOT EXISTS stock_transactions (
  id VARCHAR(50) PRIMARY KEY,
  product_id VARCHAR(50) NOT NULL,
  transaction_type ENUM('IN','OUT') NOT NULL,
  quantity INT NOT NULL,
  transaction_date DATETIME NOT NULL,
  notes VARCHAR(500),
  INDEX(product_id),
  FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS purchase_orders (
  id VARCHAR(80) PRIMARY KEY,
  supplier VARCHAR(150) NOT NULL,
  product VARCHAR(150) NOT NULL,
  quantity INT NOT NULL,
  total DECIMAL(12,2) NOT NULL,
  status ENUM('Draft','Ordered','Received','Cancelled') NOT NULL DEFAULT 'Draft',
  date DATETIME NOT NULL
);
