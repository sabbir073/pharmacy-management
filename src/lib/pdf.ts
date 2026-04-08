import { renderToBuffer } from '@react-pdf/renderer';
import React from 'react';
import InvoiceDocument from '@/components/pdf/InvoiceDocument';
import type { Sale, SaleItem } from '@/types/database';

type SaleWithItems = Sale & {
  items: SaleItem[];
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  user_name?: string;
};

export async function generateInvoicePdf(sale: SaleWithItems): Promise<Uint8Array> {
  const buffer = await renderToBuffer(
    React.createElement(InvoiceDocument, { sale }) as any
  );
  return new Uint8Array(buffer);
}
