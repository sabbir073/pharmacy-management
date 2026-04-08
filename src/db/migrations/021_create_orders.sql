CREATE TABLE IF NOT EXISTS orders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        VARCHAR(50) UNIQUE NOT NULL,
    order_date      DATE NOT NULL DEFAULT CURRENT_DATE,
    customer_name   VARCHAR(255) NOT NULL,
    order_type      VARCHAR(100),
    medicine_name   VARCHAR(255),
    company_name    VARCHAR(255),
    total_amount    NUMERIC(12, 2) NOT NULL DEFAULT 0,
    delivery_date   DATE,
    address         TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('complete', 'pending', 'cancel')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_order_id ON orders(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(order_date);

-- Seed orders from existing sales
INSERT INTO orders (order_id, order_date, customer_name, medicine_name, company_name, total_amount, status)
SELECT
  'ORD-' || (5367 + ROW_NUMBER() OVER (ORDER BY s.sale_date) - 1),
  s.sale_date::date,
  COALESCE(c.name, 'Walk-in'),
  (SELECT pr.name FROM sale_items si2 JOIN products pr ON si2.product_id = pr.id WHERE si2.sale_id = s.id LIMIT 1),
  (SELECT sup.company FROM sale_items si3 JOIN products pr2 ON si3.product_id = pr2.id LEFT JOIN suppliers sup ON pr2.supplier_id = sup.id WHERE si3.sale_id = s.id LIMIT 1),
  s.total_amount,
  CASE WHEN random() < 0.45 THEN 'complete' WHEN random() < 0.75 THEN 'pending' ELSE 'cancel' END
FROM sales s
LEFT JOIN customers c ON s.customer_id = c.id
ORDER BY s.sale_date;
