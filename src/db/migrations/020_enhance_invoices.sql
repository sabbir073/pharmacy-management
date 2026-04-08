ALTER TABLE invoices ADD COLUMN IF NOT EXISTS customer_name VARCHAR(255);
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS customer_address TEXT;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS total_discount NUMERIC(5, 2) NOT NULL DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS net_total NUMERIC(12, 2) NOT NULL DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'paid' CHECK (status IN ('paid', 'pending', 'cancel', 'draft'));
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS payment_type VARCHAR(50) DEFAULT 'cash';
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS medicine_name VARCHAR(255);
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 0;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS invoice_date DATE;

-- Seed invoices from existing sales data
INSERT INTO invoices (sale_id, invoice_number, customer_name, total_amount, total_discount, net_total, status, invoice_date, quantity)
SELECT s.id, s.invoice_number,
  COALESCE(c.name, 'Walk-in'),
  s.total_amount,
  CASE WHEN s.total_amount > 0 THEN ROUND((s.discount_amount / s.total_amount * 100)::numeric, 1) ELSE 0 END,
  s.total_amount - s.discount_amount,
  CASE WHEN random() < 0.4 THEN 'paid' WHEN random() < 0.7 THEN 'pending' ELSE 'cancel' END,
  s.sale_date::date,
  (SELECT COALESCE(SUM(si.quantity), 0) FROM sale_items si WHERE si.sale_id = s.id)
FROM sales s
LEFT JOIN customers c ON s.customer_id = c.id
WHERE NOT EXISTS (SELECT 1 FROM invoices inv WHERE inv.sale_id = s.id)
ON CONFLICT (sale_id) DO NOTHING;
