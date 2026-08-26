import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';

const root = process.cwd();
const envPath = path.join(root, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const PORT = Number(process.env.API_PORT || 5000);
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'warehouse_management';

const pool = mysql.createPool({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASSWORD, database: DB_NAME, waitForConnections: true, connectionLimit: 10 });

const seedProducts = [
 ['1','Organic Milk 1L','MILK-001','Dairy',2.5,3.99,45,20,100,2,2400,50,25],
 ['2','Whole Wheat Bread','BREAD-001','Bakery',1.2,2.49,30,15,80,1,3600,40,20],
 ['3','Fresh Eggs (12pk)','EGG-001','Dairy',3,4.99,60,25,120,3,1800,50,25],
 ['4','Bananas (per lb)','FRUIT-001','Produce',0.4,0.79,150,50,300,2,7200,60,30],
 ['5','Tomatoes (per lb)','VEG-001','Produce',1.5,2.49,80,30,150,2,4800,60,30],
 ['6','Ground Coffee 250g','COFFEE-001','Beverages',5,8.99,25,10,60,7,600,50,20],
 ['7','Orange Juice 1L','JUICE-001','Beverages',2.8,4.49,40,20,100,3,2400,50,25],
 ['8','Pasta 500g','PASTA-001','Dry Goods',1,1.99,120,40,200,5,3600,45,15],
 ['9','Rice 1kg','RICE-001','Dry Goods',2.2,3.99,90,30,150,7,2400,45,15],
 ['10','Cheddar Cheese 250g','CHEESE-001','Dairy',4.5,7.99,35,15,80,4,1200,50,25],
 ['11','Chicken Breast (per lb)','MEAT-001','Meat',4,6.99,50,20,100,2,3600,70,35],
 ['12','Olive Oil 500ml','OIL-001','Cooking',6,9.99,20,8,50,10,480,50,20],
 ['13','Yogurt 500g','YOGURT-001','Dairy',2,3.49,55,25,120,3,2400,50,25]
];
const seedSuppliers = [
 ['s1','FreshMart Suppliers','Arun Kumar','sales@freshmart.example','+91 98765 43210',3,5],
 ['s2','Green Basket Wholesale','Priya Menon','orders@greenbasket.example','+91 98450 11223',5,4],
 ['s3','Metro Food Distributors','Rahul Singh','support@metrofood.example','+91 98200 44556',7,4]
];

async function initializeDatabase() {
  const conn = await mysql.createConnection({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASSWORD });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.end();
  const c = await pool.getConnection();
  try {
    await c.query(`CREATE TABLE IF NOT EXISTS products (id VARCHAR(50) PRIMARY KEY, name VARCHAR(150) NOT NULL, sku VARCHAR(80) NOT NULL UNIQUE, category VARCHAR(100) NOT NULL, unit_cost DECIMAL(12,2) NOT NULL, selling_price DECIMAL(12,2) NOT NULL, current_stock INT NOT NULL DEFAULT 0, reorder_point INT NOT NULL DEFAULT 0, max_stock_level INT NOT NULL DEFAULT 0, lead_time_days INT NOT NULL DEFAULT 0, annual_demand INT NOT NULL DEFAULT 0, ordering_cost DECIMAL(12,2) NOT NULL DEFAULT 0, holding_cost_percent DECIMAL(8,2) NOT NULL DEFAULT 0, supplier_id VARCHAR(50), location VARCHAR(100), batch_number VARCHAR(100), expiry_date DATE NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL)`);
    await c.query(`CREATE TABLE IF NOT EXISTS suppliers (id VARCHAR(50) PRIMARY KEY, name VARCHAR(150) NOT NULL, contact VARCHAR(150), email VARCHAR(150), phone VARCHAR(50), lead_time INT NOT NULL DEFAULT 0, rating DECIMAL(3,1) NOT NULL DEFAULT 5)`);
    await c.query(`CREATE TABLE IF NOT EXISTS stock_transactions (id VARCHAR(50) PRIMARY KEY, product_id VARCHAR(50) NOT NULL, transaction_type ENUM('IN','OUT') NOT NULL, quantity INT NOT NULL, transaction_date DATETIME NOT NULL, notes VARCHAR(500), INDEX(product_id), FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE)`);
    await c.query(`CREATE TABLE IF NOT EXISTS purchase_orders (id VARCHAR(80) PRIMARY KEY, supplier VARCHAR(150) NOT NULL, product VARCHAR(150) NOT NULL, quantity INT NOT NULL, total DECIMAL(12,2) NOT NULL, status ENUM('Draft','Ordered','Received','Cancelled') NOT NULL DEFAULT 'Draft', date DATETIME NOT NULL)`);
    const [[pcount]] = await c.query('SELECT COUNT(*) AS count FROM products');
    if (pcount.count === 0) {
      const now = new Date();
      await c.query('INSERT INTO products (id,name,sku,category,unit_cost,selling_price,current_stock,reorder_point,max_stock_level,lead_time_days,annual_demand,ordering_cost,holding_cost_percent,created_at,updated_at) VALUES ?', [seedProducts.map(p => [...p, now, now])]);
    }
    const [[scount]] = await c.query('SELECT COUNT(*) AS count FROM suppliers');
    if (scount.count === 0) await c.query('INSERT INTO suppliers (id,name,contact,email,phone,lead_time,rating) VALUES ?', [seedSuppliers]);
  } finally { c.release(); }
}

function send(res, status, data) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(data)); }
async function body(req) { let raw=''; for await (const chunk of req) raw += chunk; return raw ? JSON.parse(raw) : {}; }
function productRow(r) { return { id:r.id,name:r.name,sku:r.sku,category:r.category,unitCost:Number(r.unit_cost),sellingPrice:Number(r.selling_price),currentStock:Number(r.current_stock),reorderPoint:Number(r.reorder_point),maxStockLevel:Number(r.max_stock_level),leadTimeDays:Number(r.lead_time_days),annualDemand:Number(r.annual_demand),orderingCost:Number(r.ordering_cost),holdingCostPercent:Number(r.holding_cost_percent),supplierId:r.supplier_id||undefined,location:r.location||undefined,batchNumber:r.batch_number||undefined,expiryDate:r.expiry_date||undefined,createdAt:r.created_at,updatedAt:r.updated_at}; }
function supplierRow(r) { return { id:r.id,name:r.name,contact:r.contact||'',email:r.email||'',phone:r.phone||'',leadTime:Number(r.lead_time),rating:Number(r.rating) }; }
function transactionRow(r) { return { id:r.id,productId:r.product_id,transactionType:r.transaction_type,quantity:Number(r.quantity),transactionDate:r.transaction_date,notes:r.notes||'' }; }
function orderRow(r) { return { id:r.id,supplier:r.supplier,product:r.product,quantity:Number(r.quantity),total:Number(r.total),status:r.status,date:r.date }; }

async function route(req,res) {
  const url = new URL(req.url, `http://${req.headers.host}`); const p = url.pathname; const method=req.method;
  try {
    if (method==='GET' && p==='/api/health') return send(res,200,{ok:true,database:DB_NAME});
    if (method==='GET' && p==='/api/products') { const [rows]=await pool.query('SELECT * FROM products ORDER BY created_at DESC'); return send(res,200,rows.map(productRow)); }
    if (method==='POST' && p==='/api/products') { const d=await body(req); const id=d.id||Date.now().toString(); const now=new Date(); await pool.query('INSERT INTO products (id,name,sku,category,unit_cost,selling_price,current_stock,reorder_point,max_stock_level,lead_time_days,annual_demand,ordering_cost,holding_cost_percent,supplier_id,location,batch_number,expiry_date,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',[id,d.name,d.sku,d.category,d.unitCost,d.sellingPrice,d.currentStock||0,d.reorderPoint||0,d.maxStockLevel||0,d.leadTimeDays||0,d.annualDemand||0,d.orderingCost||0,d.holdingCostPercent||0,d.supplierId||null,d.location||null,d.batchNumber||null,d.expiryDate||null,now,now]); const [rows]=await pool.query('SELECT * FROM products WHERE id=?',[id]); return send(res,201,productRow(rows[0])); }
    if (method==='PUT' && p.startsWith('/api/products/')) { const id=decodeURIComponent(p.split('/').pop()); const d=await body(req); await pool.query('UPDATE products SET name=?,sku=?,category=?,unit_cost=?,selling_price=?,current_stock=?,reorder_point=?,max_stock_level=?,lead_time_days=?,annual_demand=?,ordering_cost=?,holding_cost_percent=?,supplier_id=?,location=?,batch_number=?,expiry_date=?,updated_at=? WHERE id=?',[d.name,d.sku,d.category,d.unitCost,d.sellingPrice,d.currentStock,d.reorderPoint,d.maxStockLevel,d.leadTimeDays,d.annualDemand,d.orderingCost,d.holdingCostPercent,d.supplierId||null,d.location||null,d.batchNumber||null,d.expiryDate||null,new Date(),id]); const [rows]=await pool.query('SELECT * FROM products WHERE id=?',[id]); return send(res,200,productRow(rows[0])); }
    if (method==='DELETE' && p.startsWith('/api/products/')) { const id=decodeURIComponent(p.split('/').pop()); await pool.query('DELETE FROM products WHERE id=?',[id]); return send(res,200,{ok:true}); }
    if (method==='GET' && p==='/api/transactions') { const [rows]=await pool.query('SELECT * FROM stock_transactions ORDER BY transaction_date DESC'); return send(res,200,rows.map(transactionRow)); }
    if (method==='POST' && p==='/api/transactions') { const d=await body(req); const conn=await pool.getConnection(); try { await conn.beginTransaction(); const [[product]]=await conn.query('SELECT current_stock FROM products WHERE id=? FOR UPDATE',[d.productId]); if(!product) throw Object.assign(new Error('Product not found'),{status:404}); if(d.transactionType==='OUT' && Number(d.quantity)>Number(product.current_stock)) throw Object.assign(new Error('Insufficient stock'),{status:400}); const id=Date.now().toString(); const delta=d.transactionType==='IN'?Number(d.quantity):-Number(d.quantity); await conn.query('UPDATE products SET current_stock=current_stock+?,updated_at=? WHERE id=?',[delta,new Date(),d.productId]); await conn.query('INSERT INTO stock_transactions (id,product_id,transaction_type,quantity,transaction_date,notes) VALUES (?,?,?,?,?,?)',[id,d.productId,d.transactionType,d.quantity,new Date(),d.notes||'']); await conn.commit(); const [rows]=await conn.query('SELECT * FROM stock_transactions WHERE id=?',[id]); return send(res,201,transactionRow(rows[0])); } catch(e){await conn.rollback(); throw e;} finally{conn.release();} }
    if (method==='GET' && p==='/api/suppliers') { const [rows]=await pool.query('SELECT * FROM suppliers ORDER BY name'); return send(res,200,rows.map(supplierRow)); }
    if (method==='POST' && p==='/api/suppliers') { const d=await body(req); const id=d.id||Date.now().toString(); await pool.query('INSERT INTO suppliers (id,name,contact,email,phone,lead_time,rating) VALUES (?,?,?,?,?,?,?)',[id,d.name,d.contact,d.email,d.phone,d.leadTime,d.rating]); const [rows]=await pool.query('SELECT * FROM suppliers WHERE id=?',[id]); return send(res,201,supplierRow(rows[0])); }
    if (method==='GET' && p==='/api/orders') { const [rows]=await pool.query('SELECT * FROM purchase_orders ORDER BY date DESC'); return send(res,200,rows.map(orderRow)); }
    if (method==='POST' && p==='/api/orders') { const d=await body(req); const id=d.id||`PO-${Date.now()}`; await pool.query('INSERT INTO purchase_orders (id,supplier,product,quantity,total,status,date) VALUES (?,?,?,?,?,?,?)',[id,d.supplier,d.product,d.quantity,d.total,d.status||'Draft',d.date?new Date(d.date):new Date()]); const [rows]=await pool.query('SELECT * FROM purchase_orders WHERE id=?',[id]); return send(res,201,orderRow(rows[0])); }
    send(res,404,{error:'Route not found'});
  } catch(e) { console.error(e); send(res,e.status||500,{error:e.message||'Server error'}); }
}

initializeDatabase().then(()=>{ http.createServer(route).listen(PORT,()=>console.log(`MySQL API running at http://localhost:${PORT}`)); }).catch(e=>{console.error('Database startup failed:',e.message); process.exit(1);});
