import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

async function seed() {
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  console.log('Seeding database...\n');

  // ─── USERS ───
  const adminHash = await bcrypt.hash('admin123', 12);
  const pharmacistHash = await bcrypt.hash('pharma123', 12);

  const users = [
    ['admin@pharmacy.com', adminHash, 'Dr. Sarah Johnson', 'admin'],
    ['john@pharmacy.com', pharmacistHash, 'John Smith', 'pharmacist'],
    ['emily@pharmacy.com', pharmacistHash, 'Emily Davis', 'pharmacist'],
    ['mike@pharmacy.com', pharmacistHash, 'Michael Brown', 'pharmacist'],
  ];

  const userIds: string[] = [];
  for (const [email, hash, name, role] of users) {
    const res = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE SET full_name = $3
       RETURNING id`,
      [email, hash, name, role]
    );
    userIds.push(res.rows[0].id);
  }
  console.log(`✓ ${users.length} users seeded`);

  // ─── CATEGORIES ───
  const categories = [
    ['Antibiotics', 'Medicines that fight bacterial infections'],
    ['Pain Relief', 'Analgesics and anti-inflammatory medicines'],
    ['Vitamins & Supplements', 'Dietary supplements and vitamins'],
    ['Cardiovascular', 'Heart and blood pressure medicines'],
    ['Diabetes', 'Insulin and diabetes management medicines'],
    ['Respiratory', 'Asthma and respiratory medicines'],
    ['Dermatology', 'Skin care and treatment products'],
    ['Gastrointestinal', 'Digestive system medicines'],
  ];

  const categoryIds: string[] = [];
  for (const [name, description] of categories) {
    const res = await pool.query(
      `INSERT INTO categories (name, description)
       VALUES ($1, $2)
       ON CONFLICT (name) DO UPDATE SET description = $2
       RETURNING id`,
      [name, description]
    );
    categoryIds.push(res.rows[0].id);
  }
  console.log(`✓ ${categories.length} categories seeded`);

  // ─── SUPPLIERS ───
  const suppliers = [
    ['PharmaCorp Ltd', 'supply@pharmacorp.com', '+1-555-0101', '123 Pharma Street, New York, NY 10001', 'PharmaCorp'],
    ['MediSupply Inc', 'orders@medisupply.com', '+1-555-0102', '456 Medical Ave, Los Angeles, CA 90001', 'MediSupply'],
    ['HealthDist Co', 'info@healthdist.com', '+1-555-0103', '789 Health Blvd, Houston, TX 77001', 'HealthDist'],
    ['GlobalMeds Ltd', 'contact@globalmeds.com', '+1-555-0104', '321 Global Way, Chicago, IL 60601', 'GlobalMeds'],
    ['BioPharm Solutions', 'sales@biopharm.com', '+1-555-0105', '654 Bio Lane, Miami, FL 33101', 'BioPharm'],
  ];

  const supplierIds: string[] = [];
  for (const [name, email, phone, address, company] of suppliers) {
    const res = await pool.query(
      `INSERT INTO suppliers (name, email, phone, address, company)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT DO NOTHING
       RETURNING id`,
      [name, email, phone, address, company]
    );
    if (res.rows[0]) supplierIds.push(res.rows[0].id);
  }
  // If suppliers already existed, fetch their IDs
  if (supplierIds.length < suppliers.length) {
    const existing = await pool.query('SELECT id FROM suppliers WHERE is_active = true ORDER BY created_at');
    supplierIds.length = 0;
    existing.rows.forEach(r => supplierIds.push(r.id));
  }
  console.log(`✓ ${suppliers.length} suppliers seeded`);

  // ─── PRODUCTS (30 medicines) ───
  const products = [
    // [name, genericName, sku, categoryIdx, supplierIdx, unitPrice, costPrice, qty, threshold, expiryDate, batchNo, prescription]
    ['Amoxicillin 500mg', 'Amoxicillin', 'MED-001', 0, 0, 12.99, 7.50, 250, 30, '2027-06-15', 'B2024-001', true],
    ['Azithromycin 250mg', 'Azithromycin', 'MED-002', 0, 0, 18.50, 11.00, 180, 25, '2027-08-20', 'B2024-002', true],
    ['Ciprofloxacin 500mg', 'Ciprofloxacin', 'MED-003', 0, 1, 15.75, 9.25, 120, 20, '2027-04-10', 'B2024-003', true],
    ['Ibuprofen 400mg', 'Ibuprofen', 'MED-004', 1, 1, 8.99, 4.50, 500, 50, '2028-01-30', 'B2024-004', false],
    ['Paracetamol 500mg', 'Acetaminophen', 'MED-005', 1, 0, 5.49, 2.20, 800, 100, '2028-03-15', 'B2024-005', false],
    ['Aspirin 300mg', 'Acetylsalicylic Acid', 'MED-006', 1, 2, 6.25, 3.00, 600, 60, '2027-12-01', 'B2024-006', false],
    ['Diclofenac 50mg', 'Diclofenac Sodium', 'MED-007', 1, 1, 9.99, 5.50, 350, 40, '2027-09-25', 'B2024-007', false],
    ['Vitamin C 1000mg', 'Ascorbic Acid', 'MED-008', 2, 2, 11.99, 6.00, 400, 50, '2028-06-30', 'B2024-008', false],
    ['Vitamin D3 5000IU', 'Cholecalciferol', 'MED-009', 2, 2, 14.50, 7.80, 300, 40, '2028-09-15', 'B2024-009', false],
    ['Omega-3 Fish Oil', 'Fish Oil', 'MED-010', 2, 3, 19.99, 12.00, 200, 30, '2027-11-20', 'B2024-010', false],
    ['Multivitamin Complex', 'Multivitamin', 'MED-011', 2, 3, 16.75, 9.50, 350, 40, '2028-02-28', 'B2024-011', false],
    ['Amlodipine 5mg', 'Amlodipine', 'MED-012', 3, 0, 22.00, 14.00, 150, 20, '2027-07-10', 'B2024-012', true],
    ['Atorvastatin 20mg', 'Atorvastatin', 'MED-013', 3, 1, 28.50, 18.00, 180, 25, '2027-10-05', 'B2024-013', true],
    ['Lisinopril 10mg', 'Lisinopril', 'MED-014', 3, 4, 17.25, 10.50, 200, 30, '2027-12-20', 'B2024-014', true],
    ['Metformin 500mg', 'Metformin HCl', 'MED-015', 4, 0, 10.99, 5.80, 400, 50, '2028-04-15', 'B2024-015', true],
    ['Glimepiride 2mg', 'Glimepiride', 'MED-016', 4, 1, 24.00, 15.50, 100, 15, '2027-08-30', 'B2024-016', true],
    ['Insulin Glargine', 'Insulin', 'MED-017', 4, 4, 85.00, 60.00, 50, 10, '2027-03-01', 'B2024-017', true],
    ['Salbutamol Inhaler', 'Salbutamol', 'MED-018', 5, 2, 32.00, 20.00, 80, 15, '2027-11-10', 'B2024-018', true],
    ['Montelukast 10mg', 'Montelukast', 'MED-019', 5, 3, 19.50, 11.00, 160, 20, '2028-01-20', 'B2024-019', true],
    ['Cetirizine 10mg', 'Cetirizine', 'MED-020', 5, 2, 7.99, 3.80, 450, 50, '2028-05-30', 'B2024-020', false],
    ['Hydrocortisone Cream 1%', 'Hydrocortisone', 'MED-021', 6, 3, 13.50, 7.20, 200, 25, '2027-09-15', 'B2024-021', false],
    ['Clotrimazole Cream', 'Clotrimazole', 'MED-022', 6, 4, 11.25, 6.00, 180, 20, '2028-02-10', 'B2024-022', false],
    ['Benzoyl Peroxide 5%', 'Benzoyl Peroxide', 'MED-023', 6, 3, 9.75, 5.00, 220, 30, '2027-12-15', 'B2024-023', false],
    ['Omeprazole 20mg', 'Omeprazole', 'MED-024', 7, 0, 14.99, 8.50, 300, 35, '2027-10-30', 'B2024-024', false],
    ['Ranitidine 150mg', 'Ranitidine', 'MED-025', 7, 1, 11.50, 6.20, 250, 30, '2027-07-25', 'B2024-025', false],
    ['Loperamide 2mg', 'Loperamide', 'MED-026', 7, 2, 8.25, 4.00, 350, 40, '2028-03-20', 'B2024-026', false],
    // Low stock items (to trigger alerts)
    ['Doxycycline 100mg', 'Doxycycline', 'MED-027', 0, 4, 20.00, 12.50, 8, 15, '2027-05-10', 'B2024-027', true],
    ['Metoprolol 50mg', 'Metoprolol', 'MED-028', 3, 1, 16.50, 9.80, 5, 20, '2027-06-20', 'B2024-028', true],
    // Expiring soon items
    ['Cephalexin 500mg', 'Cephalexin', 'MED-029', 0, 2, 14.25, 8.00, 90, 15, '2026-05-01', 'B2023-029', true],
    ['Prednisolone 5mg', 'Prednisolone', 'MED-030', 5, 3, 12.00, 6.50, 70, 10, '2026-04-20', 'B2023-030', true],
  ];

  const productIds: string[] = [];
  for (const [name, genericName, sku, catIdx, supIdx, unitPrice, costPrice, qty, threshold, expiry, batch, prescription] of products) {
    const res = await pool.query(
      `INSERT INTO products (name, generic_name, sku, category_id, supplier_id, unit_price, cost_price, quantity, low_stock_threshold, expiry_date, batch_number, requires_prescription)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       ON CONFLICT (sku) DO UPDATE SET quantity = $8
       RETURNING id`,
      [name, genericName, sku, categoryIds[catIdx as number], supplierIds[supIdx as number], unitPrice, costPrice, qty, threshold, expiry, batch, prescription]
    );
    productIds.push(res.rows[0].id);
  }
  console.log(`✓ ${products.length} products seeded`);

  // ─── CUSTOMERS (15) ───
  const customers = [
    ['Alice Williams', 'alice@email.com', '+1-555-1001', '100 Oak Street, Apt 4A', '1985-03-15', null],
    ['Robert Martinez', 'robert.m@email.com', '+1-555-1002', '200 Pine Avenue', '1978-07-22', 'Regular customer, prefers generics'],
    ['Sarah Thompson', 'sarah.t@email.com', '+1-555-1003', '300 Maple Drive', '1990-11-08', null],
    ['James Anderson', 'james.a@email.com', '+1-555-1004', '400 Cedar Lane', '1965-05-30', 'Diabetic patient'],
    ['Maria Garcia', 'maria.g@email.com', '+1-555-1005', '500 Elm Street', '1972-09-12', 'Allergic to penicillin'],
    ['David Wilson', 'david.w@email.com', '+1-555-1006', '600 Birch Road', '1988-01-25', null],
    ['Jennifer Lee', 'jen.lee@email.com', '+1-555-1007', '700 Walnut Ave', '1995-06-18', null],
    ['William Taylor', null, '+1-555-1008', '800 Spruce Blvd', '1958-12-03', 'Senior citizen discount'],
    ['Linda Brown', 'linda.b@email.com', '+1-555-1009', '900 Ash Court', '1982-04-09', null],
    ['Christopher Davis', null, '+1-555-1010', '1000 Poplar Way', '1975-08-27', 'Insurance: BlueCross'],
    ['Patricia Moore', 'pat.moore@email.com', '+1-555-1011', '1100 Hickory Lane', '1993-02-14', null],
    ['Daniel Jackson', 'dan.j@email.com', '+1-555-1012', '1200 Willow St', '1968-10-20', 'Heart patient'],
    ['Elizabeth White', 'liz.w@email.com', '+1-555-1013', '1300 Sycamore Dr', '1987-07-07', null],
    ['Thomas Harris', null, '+1-555-1014', '1400 Magnolia Ave', '1955-03-19', 'Needs large print labels'],
    ['Susan Clark', 'susan.c@email.com', '+1-555-1015', '1500 Juniper Rd', '1991-11-30', null],
  ];

  const customerIds: string[] = [];
  for (const [name, email, phone, address, dob, notes] of customers) {
    const res = await pool.query(
      `INSERT INTO customers (name, email, phone, address, date_of_birth, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [name, email, phone, address, dob, notes]
    );
    customerIds.push(res.rows[0].id);
  }
  console.log(`✓ ${customers.length} customers seeded`);

  // ─── SALES (20 sales across last 3 months) ───
  const salesData: Array<{
    custIdx: number | null;
    userIdx: number;
    method: string;
    daysAgo: number;
    items: Array<[number, number]>; // [productIdx, qty]
  }> = [
    { custIdx: 0, userIdx: 1, method: 'card', daysAgo: 0, items: [[3, 2], [4, 3]] },
    { custIdx: 1, userIdx: 2, method: 'cash', daysAgo: 1, items: [[14, 1], [7, 2]] },
    { custIdx: 2, userIdx: 1, method: 'insurance', daysAgo: 1, items: [[0, 1], [23, 2]] },
    { custIdx: null, userIdx: 3, method: 'cash', daysAgo: 2, items: [[4, 5], [5, 2]] },
    { custIdx: 3, userIdx: 1, method: 'card', daysAgo: 3, items: [[14, 2], [15, 1]] },
    { custIdx: 4, userIdx: 2, method: 'mobile', daysAgo: 4, items: [[19, 3], [7, 1]] },
    { custIdx: 5, userIdx: 1, method: 'cash', daysAgo: 5, items: [[3, 4], [25, 2]] },
    { custIdx: null, userIdx: 3, method: 'card', daysAgo: 7, items: [[8, 2], [9, 1]] },
    { custIdx: 6, userIdx: 2, method: 'cash', daysAgo: 10, items: [[4, 10], [5, 5]] },
    { custIdx: 7, userIdx: 1, method: 'insurance', daysAgo: 14, items: [[11, 1], [12, 1], [13, 1]] },
    { custIdx: 8, userIdx: 3, method: 'card', daysAgo: 18, items: [[20, 2], [21, 1]] },
    { custIdx: null, userIdx: 1, method: 'cash', daysAgo: 21, items: [[4, 3], [19, 2]] },
    { custIdx: 9, userIdx: 2, method: 'insurance', daysAgo: 25, items: [[17, 1]] },
    { custIdx: 10, userIdx: 1, method: 'card', daysAgo: 30, items: [[0, 2], [1, 1]] },
    { custIdx: 11, userIdx: 3, method: 'cash', daysAgo: 35, items: [[12, 1], [23, 3]] },
    { custIdx: null, userIdx: 2, method: 'mobile', daysAgo: 40, items: [[3, 6], [6, 2]] },
    { custIdx: 12, userIdx: 1, method: 'card', daysAgo: 50, items: [[9, 2], [10, 1]] },
    { custIdx: 13, userIdx: 3, method: 'cash', daysAgo: 55, items: [[4, 8], [24, 2]] },
    { custIdx: 14, userIdx: 2, method: 'insurance', daysAgo: 65, items: [[14, 1], [18, 1]] },
    { custIdx: null, userIdx: 1, method: 'cash', daysAgo: 80, items: [[7, 3], [10, 2]] },
  ];

  let saleCount = 0;
  for (const sale of salesData) {
    const saleDate = new Date();
    saleDate.setDate(saleDate.getDate() - sale.daysAgo);
    const dateStr = saleDate.toISOString().slice(0, 10).replace(/-/g, '');
    const invoiceNum = `INV-${dateStr}-${String(saleCount + 1).padStart(4, '0')}`;

    // Calculate totals
    let subtotal = 0;
    const itemDetails: Array<{ prodId: string; qty: number; price: number; total: number }> = [];
    for (const [prodIdx, qty] of sale.items) {
      const priceRes = await pool.query('SELECT unit_price FROM products WHERE id = $1', [productIds[prodIdx]]);
      const price = parseFloat(priceRes.rows[0].unit_price);
      const total = price * qty;
      subtotal += total;
      itemDetails.push({ prodId: productIds[prodIdx], qty, price, total });
    }

    const tax = Math.round(subtotal * 0.08 * 100) / 100; // 8% tax
    const discount = saleCount % 4 === 0 ? Math.round(subtotal * 0.05 * 100) / 100 : 0; // 5% discount on every 4th sale
    const totalAmount = subtotal + tax - discount;

    const saleRes = await pool.query(
      `INSERT INTO sales (invoice_number, customer_id, user_id, subtotal, tax_amount, discount_amount, total_amount, payment_method, payment_status, sale_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        invoiceNum,
        sale.custIdx !== null ? customerIds[sale.custIdx] : null,
        userIds[sale.userIdx],
        subtotal, tax, discount, totalAmount,
        sale.method,
        'paid',
        saleDate.toISOString(),
      ]
    );
    const saleId = saleRes.rows[0].id;

    for (const item of itemDetails) {
      await pool.query(
        `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, discount, total)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [saleId, item.prodId, item.qty, item.price, 0, item.total]
      );
    }

    saleCount++;
  }
  console.log(`✓ ${saleCount} sales seeded`);

  // ─── PURCHASES (10 purchase orders) ───
  const purchasesData: Array<{
    supIdx: number;
    userIdx: number;
    status: string;
    daysAgo: number;
    items: Array<[number, number, number]>; // [productIdx, qty, unitCost]
  }> = [
    { supIdx: 0, userIdx: 0, status: 'received', daysAgo: 5, items: [[0, 100, 7.50], [4, 200, 2.20]] },
    { supIdx: 1, userIdx: 0, status: 'received', daysAgo: 10, items: [[3, 150, 4.50], [6, 100, 5.50]] },
    { supIdx: 2, userIdx: 0, status: 'received', daysAgo: 15, items: [[7, 100, 6.00], [5, 200, 3.00], [19, 150, 3.80]] },
    { supIdx: 3, userIdx: 0, status: 'received', daysAgo: 20, items: [[9, 80, 12.00], [10, 100, 9.50]] },
    { supIdx: 4, userIdx: 0, status: 'received', daysAgo: 30, items: [[13, 60, 10.50], [21, 80, 6.00]] },
    { supIdx: 0, userIdx: 0, status: 'received', daysAgo: 45, items: [[14, 100, 5.80], [23, 100, 8.50]] },
    { supIdx: 1, userIdx: 0, status: 'received', daysAgo: 60, items: [[1, 80, 11.00], [12, 50, 14.00]] },
    { supIdx: 2, userIdx: 0, status: 'ordered', daysAgo: 2, items: [[17, 30, 60.00], [18, 50, 11.00]] },
    { supIdx: 3, userIdx: 0, status: 'pending', daysAgo: 0, items: [[26, 50, 12.50], [27, 80, 9.80]] },
    { supIdx: 4, userIdx: 0, status: 'pending', daysAgo: 0, items: [[16, 20, 15.50], [28, 40, 8.00]] },
  ];

  let purchaseCount = 0;
  for (const po of purchasesData) {
    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - po.daysAgo);
    const dateStr = orderDate.toISOString().slice(0, 10).replace(/-/g, '');
    const refNum = `PO-${dateStr}-${String(purchaseCount + 1).padStart(4, '0')}`;

    let subtotal = 0;
    for (const [, qty, cost] of po.items) {
      subtotal += qty * cost;
    }
    const tax = Math.round(subtotal * 0.05 * 100) / 100; // 5% tax
    const totalAmount = subtotal + tax;

    const receivedDate = po.status === 'received'
      ? new Date(orderDate.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString()
      : null;

    const poRes = await pool.query(
      `INSERT INTO purchases (reference_number, supplier_id, user_id, subtotal, tax_amount, total_amount, status, order_date, received_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [refNum, supplierIds[po.supIdx], userIds[po.userIdx], subtotal, tax, totalAmount, po.status, orderDate.toISOString(), receivedDate]
    );
    const poId = poRes.rows[0].id;

    for (const [prodIdx, qty, cost] of po.items) {
      await pool.query(
        `INSERT INTO purchase_items (purchase_id, product_id, quantity, unit_cost, total)
         VALUES ($1, $2, $3, $4, $5)`,
        [poId, productIds[prodIdx], qty, cost, qty * cost]
      );
    }

    purchaseCount++;
  }
  console.log(`✓ ${purchaseCount} purchase orders seeded`);

  // ─── SUMMARY ───
  console.log('\n══════════════════════════════════════');
  console.log('  Seed complete!');
  console.log('══════════════════════════════════════');
  console.log(`  Users:      ${users.length}`);
  console.log(`  Categories: ${categories.length}`);
  console.log(`  Suppliers:  ${suppliers.length}`);
  console.log(`  Products:   ${products.length}`);
  console.log(`  Customers:  ${customers.length}`);
  console.log(`  Sales:      ${saleCount}`);
  console.log(`  Purchases:  ${purchaseCount}`);
  console.log('──────────────────────────────────────');
  console.log('  Login credentials:');
  console.log('  Admin:      admin@pharmacy.com / admin123');
  console.log('  Pharmacist: john@pharmacy.com  / pharma123');
  console.log('══════════════════════════════════════\n');

  await pool.end();
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
