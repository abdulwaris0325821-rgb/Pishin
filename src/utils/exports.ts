import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import * as XLSX from 'xlsx';
import type { Complaint, Farmer, Fruit, MarketRate, Order } from '../types';
import { daysUntil } from '../data/seedData';

export async function generateQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 240,
    margin: 1,
    color: {
      dark: '#165A3E',
      light: '#FFFFFF',
    },
  });
}

export function exportInventoryPdf(fruits: Fruit[]): void {
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(16);
  doc.setTextColor(22, 90, 62);
  doc.text('Pishin Fruit Market Online — Inventory & Expiry Report', 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`Generated: ${new Date().toLocaleString()} | Total Listings: ${fruits.length}`, 14, 25);

  autoTable(doc, {
    startY: 32,
    head: [['Product', 'Variety', 'Origin', 'Grade', 'Retail (PKR/kg)', 'Wholesale', 'Stock (kg)', 'Expiry', 'Days Left', 'Status']],
    body: fruits.map((f) => {
      const days = daysUntil(f.expiryDate);
      const status =
        days <= 5 ? 'Expiring Soon' : f.stockKg <= f.lowStockThreshold ? 'Low Stock' : 'Healthy';
      return [
        f.nameEn,
        f.variety,
        f.village,
        f.grade,
        String(f.pricePerKg),
        String(f.wholesalePrice),
        String(f.stockKg),
        f.expiryDate,
        String(days),
        status,
      ];
    }),
    headStyles: { fillColor: [22, 90, 62] },
    styles: { fontSize: 9 },
  });

  doc.save(`pishin-inventory-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportRatesPdf(rates: MarketRate[]): void {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.setTextColor(22, 90, 62);
  doc.text('Pishin Fruit Market — Daily Mandi Rates', 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`Date: ${new Date().toISOString().slice(0, 10)} | Currency: PKR`, 14, 25);

  autoTable(doc, {
    startY: 32,
    head: [['Fruit', 'Unit', 'Min (PKR)', 'Max (PKR)', 'Modal (PKR)', 'Previous', 'Change']],
    body: rates.map((r) => {
      const diff = r.modalPrice - r.prevPrice;
      const changeStr = diff > 0 ? `+${diff}` : String(diff);
      return [
        r.fruitNameEn,
        r.unit,
        String(r.minPrice),
        String(r.maxPrice),
        String(r.modalPrice),
        String(r.prevPrice),
        changeStr,
      ];
    }),
    headStyles: { fillColor: [22, 90, 62] },
  });

  doc.save(`pishin-daily-rates-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export async function exportInvoicePdf(order: Order): Promise<void> {
  const doc = new jsPDF();
  const qrUrl = await generateQrDataUrl(order.qrPayload);

  doc.setFillColor(22, 90, 62);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('Pishin Fruit Market Online', 14, 16);
  doc.setFontSize(10);
  doc.text('Verified QR Product Invoice · Pishin, Balochistan', 14, 24);
  doc.text(`Invoice: ${order.invoiceNumber}`, 142, 18);

  doc.setTextColor(24, 28, 24);
  doc.setFontSize(11);
  doc.text(`Buyer: ${order.buyerName}`, 14, 46);
  doc.text(`Phone: ${order.buyerPhone}`, 14, 53);
  doc.text(`Address: ${order.buyerAddress}`, 14, 60);
  doc.text(`Payment: ${order.paymentMethod.toUpperCase()}`, 14, 67);
  doc.text(`Status: ${order.status.toUpperCase()}`, 14, 74);

  doc.addImage(qrUrl, 'PNG', 150, 42, 42, 42);
  doc.setFontSize(8);
  doc.setTextColor(90, 90, 90);
  doc.text('Scan to verify authenticity', 151, 88);

  autoTable(doc, {
    startY: 96,
    head: [['Item', 'Qty (kg)', 'Rate (PKR/kg)', 'Line Total (PKR)']],
    body: order.items.map((item) => [
      item.nameEn,
      String(item.qtyKg),
      String(item.pricePerKg),
      String(item.lineTotal),
    ]),
    headStyles: { fillColor: [22, 90, 62] },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 140;
  doc.setFontSize(11);
  doc.setTextColor(24, 28, 24);
  doc.text(`Subtotal: PKR ${order.subtotal.toLocaleString()}`, 135, finalY + 12);
  doc.text(`Delivery: PKR ${order.deliveryFee.toLocaleString()}`, 135, finalY + 19);
  doc.setFontSize(13);
  doc.setTextColor(22, 90, 62);
  doc.text(`Total: PKR ${order.total.toLocaleString()}`, 135, finalY + 28);

  doc.setFontSize(8);
  doc.setTextColor(110, 110, 110);
  doc.text(`Verification Payload: ${order.qrPayload}`, 14, 280, { maxWidth: 182 });

  doc.save(`${order.invoiceNumber}.pdf`);
}

export function exportFullExcel(
  fruits: Fruit[],
  rates: MarketRate[],
  farmers: Farmer[],
  orders: Order[]
): void {
  const wb = XLSX.utils.book_new();

  const fruitRows = fruits.map((f) => ({
    ID: f.id,
    Name_EN: f.nameEn,
    Name_PS: f.name,
    Category: f.category,
    Origin: f.village,
    Farmer: f.farmerName,
    Grade: f.grade,
    Price_PKR_KG: f.pricePerKg,
    Wholesale_PKR_KG: f.wholesalePrice,
    Stock_KG: f.stockKg,
    Low_Threshold: f.lowStockThreshold,
    Harvest_Date: f.harvestDate,
    Expiry_Date: f.expiryDate,
    Days_Left: daysUntil(f.expiryDate),
    Featured: f.featured ? 'Yes' : 'No',
    Verified: f.verified ? 'Yes' : 'No',
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(fruitRows), 'Inventory');

  const rateRows = rates.map((r) => ({
    Date: r.date,
    Fruit: r.fruitNameEn,
    Min_PKR: r.minPrice,
    Max_PKR: r.maxPrice,
    Modal_PKR: r.modalPrice,
    Prev_PKR: r.prevPrice,
    Change: r.modalPrice - r.prevPrice,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rateRows), 'DailyRates');

  const farmerRows = farmers.map((fm) => ({
    ID: fm.id,
    Name: fm.nameEn,
    Orchard: fm.orchardName,
    Village: fm.village,
    WhatsApp: fm.whatsapp,
    Verified: fm.verified ? 'Yes' : 'No',
    TrustScore: fm.trustScore,
    Rating: fm.rating,
    Sales: fm.totalSales,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(farmerRows), 'Farmers');

  if (orders.length > 0) {
    const orderRows = orders.map((o) => ({
      Invoice: o.invoiceNumber,
      Buyer: o.buyerName,
      Phone: o.buyerPhone,
      Payment: o.paymentMethod,
      Status: o.status,
      Subtotal: o.subtotal,
      Delivery: o.deliveryFee,
      Total_PKR: o.total,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(orderRows), 'Orders');
  }

  XLSX.writeFile(wb, `pishin-fruit-market-report-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function downloadJsonBackup(data: {
  fruits: Fruit[];
  farmers: Farmer[];
  marketRates: MarketRate[];
  orders: Order[];
  complaints: Complaint[];
}): void {
  const payload = {
    app: 'Pishin Fruit Market Online',
    exportedAt: new Date().toISOString(),
    version: 1,
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pishin-market-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
