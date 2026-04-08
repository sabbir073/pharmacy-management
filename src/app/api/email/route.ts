import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth-helpers';
import { sendLowStockAlert } from '@/lib/email';
import { getLowStockProducts } from '@/db/queries/inventory';

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { type } = body;

    if (type === 'low_stock_alert') {
      const products = await getLowStockProducts();
      if (products.length === 0) {
        return NextResponse.json({ message: 'No low stock products' });
      }
      await sendLowStockAlert(products);
      return NextResponse.json({ message: `Alert sent for ${products.length} products` });
    }

    return NextResponse.json({ error: 'Unknown email type' }, { status: 400 });
  } catch (err) {
    console.error('Error sending email:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
