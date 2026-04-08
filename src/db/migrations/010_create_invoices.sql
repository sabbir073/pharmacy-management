CREATE TABLE IF NOT EXISTS invoices (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sale_id         UUID UNIQUE NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    invoice_number  VARCHAR(50) NOT NULL,
    pdf_url         TEXT,
    generated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoices_sale ON invoices(sale_id);
