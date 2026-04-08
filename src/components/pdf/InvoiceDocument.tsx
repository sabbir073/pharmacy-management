import React from 'react';
import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import type { Sale, SaleItem } from '@/types/database';

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: 'Helvetica' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  logo: { fontSize: 24, fontWeight: 'bold', color: '#1B6B93' },
  subtitle: { fontSize: 10, color: '#666', marginTop: 4 },
  invoiceTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'right', color: '#333' },
  invoiceNumber: { fontSize: 10, textAlign: 'right', color: '#666', marginTop: 4 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: 'bold', color: '#333', marginBottom: 8, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { color: '#666', fontSize: 9 },
  value: { fontSize: 10, fontWeight: 'bold' },
  tableHeader: { flexDirection: 'row', backgroundColor: '#1B6B93', padding: 8, borderRadius: 4 },
  tableHeaderText: { color: '#fff', fontSize: 9, fontWeight: 'bold' },
  tableRow: { flexDirection: 'row', padding: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  tableRowAlt: { flexDirection: 'row', padding: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', backgroundColor: '#fafafa' },
  col1: { width: '5%' },
  col2: { width: '35%' },
  col3: { width: '15%', textAlign: 'right' },
  col4: { width: '15%', textAlign: 'right' },
  col5: { width: '15%', textAlign: 'right' },
  col6: { width: '15%', textAlign: 'right' },
  totalsSection: { marginTop: 20, alignItems: 'flex-end' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', width: 200, marginBottom: 4 },
  totalLabel: { fontSize: 10, color: '#666' },
  totalValue: { fontSize: 10, fontWeight: 'bold' },
  grandTotal: { flexDirection: 'row', justifyContent: 'space-between', width: 200, marginTop: 8, paddingTop: 8, borderTopWidth: 2, borderTopColor: '#1B6B93' },
  grandTotalLabel: { fontSize: 14, fontWeight: 'bold', color: '#1B6B93' },
  grandTotalValue: { fontSize: 14, fontWeight: 'bold', color: '#1B6B93' },
  footer: { position: 'absolute', bottom: 40, left: 40, right: 40, textAlign: 'center', color: '#999', fontSize: 8, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 },
});

interface InvoiceDocumentProps {
  sale: Sale & {
    items: SaleItem[];
    customer_name?: string;
    customer_email?: string;
    customer_phone?: string;
    user_name?: string;
  };
}

const formatCurrency = (amount: number) => `$${Number(amount).toFixed(2)}`;

export default function InvoiceDocument({ sale }: InvoiceDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>PharmaCare</Text>
            <Text style={styles.subtitle}>Pharmacy Management System</Text>
            <Text style={styles.subtitle}>123 Pharmacy Street, City</Text>
            <Text style={styles.subtitle}>Phone: +1-555-0100</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{sale.invoice_number}</Text>
            <Text style={styles.invoiceNumber}>Date: {new Date(sale.sale_date).toLocaleDateString()}</Text>
          </View>
        </View>

        {/* Customer Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bill To</Text>
          <View style={styles.row}>
            <View>
              <Text style={styles.value}>{(sale as any).customer_name || 'Walk-in Customer'}</Text>
              {(sale as any).customer_email && <Text style={styles.label}>{(sale as any).customer_email}</Text>}
              {(sale as any).customer_phone && <Text style={styles.label}>{(sale as any).customer_phone}</Text>}
            </View>
            <View>
              <Text style={styles.label}>Payment Method</Text>
              <Text style={styles.value}>{sale.payment_method.toUpperCase()}</Text>
              <Text style={styles.label}>Status: {sale.payment_status.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Items Table */}
        <View style={styles.section}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.col1]}>#</Text>
            <Text style={[styles.tableHeaderText, styles.col2]}>Product</Text>
            <Text style={[styles.tableHeaderText, styles.col3]}>Qty</Text>
            <Text style={[styles.tableHeaderText, styles.col4]}>Price</Text>
            <Text style={[styles.tableHeaderText, styles.col5]}>Disc.</Text>
            <Text style={[styles.tableHeaderText, styles.col6]}>Total</Text>
          </View>
          {sale.items.map((item, index) => (
            <View key={item.id} style={index % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
              <Text style={styles.col1}>{index + 1}</Text>
              <Text style={styles.col2}>{(item as any).product_name || 'Product'}</Text>
              <Text style={styles.col3}>{item.quantity}</Text>
              <Text style={styles.col4}>{formatCurrency(Number(item.unit_price))}</Text>
              <Text style={styles.col5}>{formatCurrency(Number(item.discount))}</Text>
              <Text style={styles.col6}>{formatCurrency(Number(item.total))}</Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsSection}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatCurrency(Number(sale.subtotal))}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax</Text>
            <Text style={styles.totalValue}>{formatCurrency(Number(sale.tax_amount))}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Discount</Text>
            <Text style={styles.totalValue}>-{formatCurrency(Number(sale.discount_amount))}</Text>
          </View>
          <View style={styles.grandTotal}>
            <Text style={styles.grandTotalLabel}>TOTAL</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(Number(sale.total_amount))}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your business! | PharmaCare Pharmacy Management System</Text>
          <Text>This is a computer-generated invoice.</Text>
        </View>
      </Page>
    </Document>
  );
}
