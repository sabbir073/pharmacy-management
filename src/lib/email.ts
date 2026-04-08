import nodemailer from 'nodemailer';
import { query } from '@/db';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const fromEmail = process.env.EMAIL_FROM || 'noreply@pharmacy.com';

async function logEmail(recipient: string, subject: string, template: string, status: 'sent' | 'failed', errorMessage?: string) {
  try {
    await query(
      'INSERT INTO email_logs (recipient, subject, template, status, error_message) VALUES ($1, $2, $3, $4, $5)',
      [recipient, subject, template, status, errorMessage || null]
    );
  } catch (err) {
    console.error('Failed to log email:', err);
  }
}

export async function sendLowStockAlert(products: Array<{ name: string; quantity: number; low_stock_threshold: number }>) {
  const admins = await query<{ email: string }>('SELECT email FROM users WHERE role = $1 AND is_active = true', ['admin']);
  if (admins.rows.length === 0) return;

  const productList = products.map(p => `- ${p.name}: ${p.quantity} units (threshold: ${p.low_stock_threshold})`).join('\n');

  for (const admin of admins.rows) {
    try {
      await transporter.sendMail({
        from: fromEmail,
        to: admin.email,
        subject: 'Low Stock Alert - PharmaCare',
        html: `
          <h2>Low Stock Alert</h2>
          <p>The following products are running low on stock:</p>
          <pre>${productList}</pre>
          <p>Please reorder these items soon.</p>
          <p>- PharmaCare System</p>
        `,
      });
      await logEmail(admin.email, 'Low Stock Alert - PharmaCare', 'low_stock_alert', 'sent');
    } catch (err: any) {
      await logEmail(admin.email, 'Low Stock Alert - PharmaCare', 'low_stock_alert', 'failed', err.message);
    }
  }
}

export async function sendOrderConfirmation(saleData: {
  invoiceNumber: string;
  customerEmail: string;
  customerName: string;
  totalAmount: number;
  items: Array<{ product_name: string; quantity: number; total: number }>;
}) {
  const itemsHtml = saleData.items
    .map(item => `<tr><td>${item.product_name}</td><td>${item.quantity}</td><td>$${Number(item.total).toFixed(2)}</td></tr>`)
    .join('');

  try {
    await transporter.sendMail({
      from: fromEmail,
      to: saleData.customerEmail,
      subject: `Order Confirmation - ${saleData.invoiceNumber}`,
      html: `
        <h2>Order Confirmation</h2>
        <p>Dear ${saleData.customerName},</p>
        <p>Thank you for your purchase. Here are your order details:</p>
        <p><strong>Invoice:</strong> ${saleData.invoiceNumber}</p>
        <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse;">
          <thead><tr><th>Product</th><th>Qty</th><th>Total</th></tr></thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <p><strong>Total: $${saleData.totalAmount.toFixed(2)}</strong></p>
        <p>Thank you for choosing PharmaCare!</p>
      `,
    });
    await logEmail(saleData.customerEmail, `Order Confirmation - ${saleData.invoiceNumber}`, 'order_confirmation', 'sent');
  } catch (err: any) {
    await logEmail(saleData.customerEmail, `Order Confirmation - ${saleData.invoiceNumber}`, 'order_confirmation', 'failed', err.message);
  }
}
