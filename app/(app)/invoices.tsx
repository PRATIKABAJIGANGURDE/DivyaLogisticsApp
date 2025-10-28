import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Share, Platform, TextInput } from 'react-native';
import { useState, useMemo } from 'react';
import { FileText, CheckSquare, Square, Download, Trash2 } from 'lucide-react-native';
import { useData } from '@/contexts/DataContext';
import { TransportEntry } from '@/types';
import Colors from '@/constants/colors';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export default function InvoicesScreen() {
  const { entries } = useData();
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');

  const availableEntries = entries.filter(entry => entry.paymentStatus === 'unpaid');

  const toggleSelection = (id: string) => {
    setSelectedEntries(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedEntries.length === availableEntries.length) {
      setSelectedEntries([]);
    } else {
      setSelectedEntries(availableEntries.map(e => e.id));
    }
  };

  const handleGeneratePDF = async () => {
    if (selectedEntries.length === 0) {
      Alert.alert('No Entries Selected', 'Please select at least one entry to generate an invoice.');
      return;
    }

    if (!invoiceNumber.trim()) {
      Alert.alert('Invoice Number Required', 'Please enter an invoice number.');
      return;
    }

    try {
      const selectedData = entries.filter(e => selectedEntries.includes(e.id));
      const html = generateInvoiceHTML(selectedData, invoiceNumber.trim());
      
      // Generate PDF
      const { uri } = await Print.printToFileAsync({
        html,
        base64: false,
      });

      // Share the PDF
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Share Invoice PDF',
        });
      } else {
        Alert.alert('Error', 'Sharing is not available on this device');
      }
    } catch (error) {
      console.error('PDF generation error:', error);
      Alert.alert('Error', 'Failed to generate PDF');
    }
  };

  const handleClearSelection = () => {
    setSelectedEntries([]);
  };



  const generateInvoiceText = (invoiceEntries: TransportEntry[]): string => {
    const invoiceNo = `DL-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    const currentDate = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const subtotal = invoiceEntries.reduce((sum, e) => sum + e.totalRent, 0);
    const gst = subtotal * 0.18;
    const grandTotal = subtotal + gst;

    let text = `═══════════════════════════════════════
DIVYA LOGISTICS - INVOICE
═══════════════════════════════════════

Company Details:
${'Divya Logistics'.toUpperCase()}
Gurudatta Apt, Shop No 1, Plot No 43/44
Near Bhaji Market, Vishwas Nagar road
Ashok Nagar, Satpur, Nashik-422012
Mob: 9373990397 / 9922990396
Email: services.divyalogistic@gmail.com
GSTIN: 27BVTPG2886D1Z6

Invoice No: ${invoiceNo}
Date: ${currentDate}
Billing Branch: Nashik

─────────────────────────────────────
BILL TO:
─────────────────────────────────────
CESARE BONETTI INTERNATIONAL PVT. LTD.
Gate no. 135 To 140, Gonde Dumble
Igatpuri, Nashik 422403
GSTIN: 27AAHCC1670N1ZC

─────────────────────────────────────
TRANSPORT DETAILS:
─────────────────────────────────────
`;

    invoiceEntries.forEach((entry, index) => {
      text += `\n${index + 1}. LR No: ${entry.lrNo}
   Date: ${new Date(entry.date).toLocaleDateString('en-IN')}
   Vehicle: ${entry.vehicleNumber}
   From: ${entry.fromPlace} → To: ${entry.toPlace}
   Weight: ${entry.goodsWeight} Kg
   Freight: ₹${entry.rent.toFixed(2)}
   Extra Collection: ₹${entry.collectionPointAmount.toFixed(2)}
   Holting: ₹${entry.holting.toFixed(2)}
   Total: ₹${entry.totalRent.toFixed(2)}
─────────────────────────────────────`;
    });

    text += `

TOTAL SUMMARY:
─────────────────────────────────────
Subtotal: ₹${subtotal.toFixed(2)}
GST (18%): ₹${gst.toFixed(2)}
═══════════════════════════════════════
GRAND TOTAL: ₹${grandTotal.toFixed(2)}
═══════════════════════════════════════

Bank Details:
Bank Name: HDFC BANK
IFSC Code: HDFC0001246
A/c No.: 50200104483908
Branch: Sharanpur Road, Nashik

═══════════════════════════════════════
Terms & Conditions:
1. Payments should be made only by A/C Payee cheque/DD/NEFT/RTGS in favor of Divya Logistics.
2. All subject to Nashik jurisdiction only.
3. It is mandatory to obtain a money receipt from our branch for any payment against bill.
   Interest @ 2% p.m. will be charged if bill is not paid within 7 days.

Authorized Sign

This is a computer generated invoice.
═══════════════════════════════════════`;

    return text;
  };

  // Number to words conversion
  const NUMBER_WORDS = {
    ones: [
      '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 
      'Seventeen', 'Eighteen', 'Nineteen'
    ],
    tens: ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
  };

  const twoDigitsToWords = (n: number): string => 
    n < 20 ? NUMBER_WORDS.ones[n] : `${NUMBER_WORDS.tens[Math.floor(n / 10)]}${n % 10 ? ' ' + NUMBER_WORDS.ones[n % 10] : ''}`;

  const amountInWords = (amount: number): string => {
    if (amount === 0) return 'Zero';
    
    const rupees = Math.floor(Math.max(0, Math.round(amount)));
    let words = '';
    
    const crore = Math.floor(rupees / 10000000);
    const lakh = Math.floor((rupees % 10000000) / 100000);
    const thousand = Math.floor((rupees % 100000) / 1000);
    const hundred = Math.floor((rupees % 1000) / 100);
    const rest = rupees % 100;

    if (crore) words += `${twoDigitsToWords(crore)} Crore `;
    if (lakh) words += `${twoDigitsToWords(lakh)} Lakh `;
    if (thousand) words += `${twoDigitsToWords(thousand)} Thousand `;
    if (hundred) words += `${NUMBER_WORDS.ones[hundred]} Hundred `;
    if (rest) words += `${hundred && rest ? 'and ' : ''}${twoDigitsToWords(rest)} `;
    
    return `Rupees ${words.trim()} only`;
  };

  const currency = (n: number): string => 
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n || 0);

  const generateInvoiceHTML = (invoiceEntries: TransportEntry[], customInvoiceNumber: string): string => {
    const currentDate = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    const subtotal = invoiceEntries.reduce((sum, e) => sum + e.totalRent, 0);
    const gstAmount = subtotal * 0.18;
    const grandTotal = subtotal + gstAmount;
    const grandTotalInWords = amountInWords(grandTotal);

    const entriesHTML = invoiceEntries.map((entry, index) => `
      <tr style="${index % 2 === 0 ? 'background-color: #f9fafb;' : 'background-color: white;'}">
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center; font-family: monospace; font-size: 10px;">${entry.lrNo || '-'}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${currentDate}</td>
        <td style="padding: 8px; font-weight: 600; border-bottom: 1px solid #e5e7eb; color: #1d4ed8;">${entry.vehicleNumber}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${entry.fromPlace}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${entry.toPlace}</td>
        <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e5e7eb;">${entry.goodsWeight?.toLocaleString('en-IN') || '0'}</td>
        <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e5e7eb;">${currency(entry.rent)}</td>
        <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e5e7eb;">${entry.collectionPoint || 0}</td>
        <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e5e7eb;">${currency(entry.collectionPointAmount || 0)}</td>
        <td style="padding: 8px; text-align: right; border-bottom: 1px solid #e5e7eb;">${currency(entry.holting || 0)}</td>
        <td style="padding: 8px; text-align: right; font-weight: 600; border-bottom: 1px solid #e5e7eb; color: #1e40af;">${currency(entry.totalRent || entry.rent)}</td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Divya Logistics - Invoice ${customInvoiceNumber}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: Arial, sans-serif;
            color: #374151;
            line-height: 1.4;
            background: white;
          }
          .container {
            max-width: 210mm;
            margin: 0 auto;
            padding: 0;
          }
          .header {
            padding: 0 32px;
            padding-top: 0;
            padding-bottom: 12px;
            border-bottom: 4px solid #2563eb;
          }
          .header-content {
            display: flex;
            align-items: center;
            gap: 16px;
          }
          .logo-section {
            width: 64px;
            height: 64px;
            background: #f3f4f6;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            color: #2563eb;
            font-size: 12px;
          }
          .company-info {
            flex: 1;
          }
          .company-name {
            font-size: 30px;
            font-weight: 800;
            letter-spacing: 0.05em;
            color: #1d4ed8;
            text-transform: uppercase;
            margin-bottom: 8px;
          }
          .company-address {
            font-size: 12px;
            color: #6b7280;
            line-height: 1.3;
            margin-bottom: 8px;
          }
          .company-contact {
            font-size: 12px;
            color: #6b7280;
            line-height: 1.2;
          }
          .invoice-box {
            margin-left: auto;
            text-align: right;
          }
          .gstin {
            font-size: 12px;
            font-weight: 600;
            color: #374151;
            margin-bottom: 8px;
          }
          .invoice-details {
            border: 1px solid #d1d5db;
            border-radius: 8px;
            padding: 8px;
            font-size: 14px;
            background: rgba(59, 130, 246, 0.05);
          }
          .invoice-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 24px;
            margin-bottom: 4px;
          }
          .invoice-row:last-child {
            margin-bottom: 0;
          }
          .invoice-label {
            color: #6b7280;
            font-size: 12px;
          }
          .invoice-value {
            font-weight: bold;
            font-size: 18px;
          }
          .invoice-date {
            font-size: 12px;
          }
          .party-section {
            padding: 0 32px;
            padding-top: 12px;
            padding-bottom: 12px;
            border-bottom: 1px solid #e5e7eb;
          }
          .party-content {
            display: grid;
            grid-template-columns: 2fr 1fr;
            gap: 16px;
          }
          .party-details {
            font-size: 14px;
            color: #6b7280;
          }
          .party-line {
            display: flex;
            align-items: flex-start;
            gap: 8px;
            margin-bottom: 4px;
          }
          .party-line:last-child {
            margin-bottom: 0;
          }
          .party-label {
            width: 64px;
            font-weight: 600;
            font-size: 12px;
          }
          .party-name {
            color: #dc2626;
            font-weight: bold;
          }
          .table-section {
            padding: 16px;
          }
          .table-container {
            border: 2px solid #2563eb;
            border-radius: 8px;
            overflow: hidden;
          }
          table {
            width: 100%;
            table-layout: fixed;
            font-size: 10px;
            line-height: 1.2;
            border-collapse: collapse;
          }
          th {
            padding: 8px;
            text-align: left;
            background: linear-gradient(to right, #2563eb, #1d4ed8);
            color: white;
            font-weight: bold;
            border-right: 1px solid #1d4ed8;
          }
          th:last-child {
            border-right: none;
          }
          .summary-section {
            padding: 0 32px;
            padding-bottom: 24px;
            display: grid;
            grid-template-columns: 7fr 5fr;
            gap: 24px;
          }
          .bank-details {
            font-size: 14px;
          }
          .bank-title {
            font-weight: 600;
            margin-bottom: 4px;
          }
          .bank-line {
            display: flex;
            flex-wrap: wrap;
            gap: 16px;
            gap-y: 4px;
            margin-bottom: 12px;
          }
          .bank-item {
            display: flex;
            align-items: center;
          }
          .amount-words {
            margin: 12px 0;
            font-size: 14px;
          }
          .amount-words-label {
            font-weight: 600;
            margin-right: 4px;
          }
          .amount-words-value {
            display: inline-block;
            padding: 8px 12px;
            border-radius: 8px;
            background: #dbeafe;
            color: #1e40af;
            font-weight: bold;
            border: 1px solid #93c5fd;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
          }
          .terms {
            margin-top: 8px;
            font-size: 12px;
            color: #dc2626;
            list-style: decimal;
            padding-left: 20px;
            line-height: 1.4;
          }
          .terms li {
            margin-bottom: 4px;
          }
          .totals-container {
            border: 2px solid #2563eb;
            border-radius: 8px;
            overflow: hidden;
            margin-bottom: 16px;
          }
          .total-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            font-size: 14px;
            border-bottom: 1px solid #e5e7eb;
          }
          .total-row:last-child {
            border-bottom: none;
          }
          .total-label {
            padding: 12px;
            border-right: 1px solid #e5e7eb;
            font-weight: 500;
          }
          .total-value {
            padding: 12px;
            text-align: right;
            font-weight: 600;
          }
          .subtotal-row {
            background: #dbeafe;
          }
          .gst-row {
            background: #f9fafb;
          }
          .grand-total-row {
            background: #2563eb;
            color: white;
          }
          .grand-total-label {
            border-right: 1px solid #1d4ed8;
            font-weight: bold;
          }
          .grand-total-value {
            font-weight: bold;
            font-size: 18px;
          }
          .stamp-area {
            height: 80px;
            border: 1px solid #d1d5db;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            color: #6b7280;
          }
          .footer {
            padding: 0 32px;
            padding-bottom: 32px;
            text-align: center;
            font-size: 14px;
            color: #6b7280;
          }
          .footer-company {
            font-weight: 600;
            color: #1d4ed8;
          }
          .footer-note {
            font-size: 12px;
            margin-top: 4px;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header -->
          <header class="header">
            <div class="header-content">
              <div class="logo-section">
                DL
              </div>
              <div class="company-info">
                <div class="company-name">DIVYA LOGISTICS</div>
                <div class="company-address">Gurudatta Apt, Shop No 1, Plot No 43/44, Near Bhaji Market, Vishwas Nagar road, Ashok Nagar, Satpur, Nashik-422012</div>
                <div class="company-contact">
                  Mob: 9373990397 / 9922990396<br>
                  Email: services.divyalogistic@gmail.com
                </div>
              </div>
              <div class="invoice-box">
                <div class="gstin">GSTIN: 27BVTPG2886D1Z6</div>
                <div class="invoice-details">
                  <div class="invoice-row">
                    <span class="invoice-label">Invoice No.</span>
                    <span class="invoice-value">${customInvoiceNumber}</span>
                  </div>
                  <div class="invoice-row">
                    <span class="invoice-label">Date</span>
                    <span class="invoice-date">${currentDate}</span>
                  </div>
                  <div class="invoice-row">
                    <span class="invoice-label">Billing Branch</span>
                    <span>Nashik</span>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <!-- Party Details -->
          <section class="party-section">
            <div class="party-content">
              <div class="party-details">
                <div class="party-line">
                  <span class="party-label">To:</span>
                  <span class="party-name">CESARE BONETTI INTERNATIONAL PVT. LTD.</span>
                </div>
                <div class="party-line">
                  <span class="party-label">Add:</span>
                  <span>Gate no. 135 To 140, Gonde Dumble, Igatpuri, Nashik 422403</span>
                </div>
                <div class="party-line">
                  <span class="party-label">GSTIN:</span>
                  <span>27AAHCC1670N1ZC</span>
                </div>
              </div>
            </div>
          </section>

          <!-- Table -->
          <main class="table-section">
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th style="width: 7%;">LR No.</th>
                    <th style="width: 10%;">LR Date</th>
                    <th style="width: 13%;">Vehicle No.</th>
                    <th style="width: 11%;">From</th>
                    <th style="width: 9%;">To</th>
                    <th style="width: 9%; text-align: right;">Weight Kg</th>
                    <th style="width: 10%; text-align: right;">Freight (₹)</th>
                    <th style="width: 9%; text-align: right;">Extra Collection Pt</th>
                    <th style="width: 11%; text-align: right;">Extra Collection Amt (₹)</th>
                    <th style="width: 9%; text-align: right;">Holting (₹)</th>
                    <th style="width: 12%; text-align: right;">Total (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  ${entriesHTML}
                </tbody>
              </table>
            </div>
          </main>

          <!-- Bank Details & Totals -->
          <section class="summary-section">
            <div class="bank-details">
              <div class="bank-title">Bank Details :</div>
              <div class="bank-line">
                <div class="bank-item">
                  <span>Bank Name : </span>
                  <span>HDFC BANK</span>
                </div>
                <div class="bank-item">
                  <span>IFSC Code : </span>
                  <span>HDFC0001246</span>
                </div>
                <div class="bank-item">
                  <span>A/c No. : </span>
                  <span>50200104483908</span>
                </div>
                <div class="bank-item">
                  <span>Branch : </span>
                  <span>Sharanpur Road, Nashik</span>
                </div>
              </div>
              <div class="amount-words">
                <span class="amount-words-label">Amount in words:</span>
                <span class="amount-words-value">${grandTotalInWords}</span>
              </div>
              <ul class="terms">
                <li>Payments of bill should be made only by A/C Payee cheque/DD/NEFT/RTGS in favor of Divya Logistics.</li>
                <li>All subject to Nashik jurisdiction only.</li>
                <li>It is mandatory to obtain a money receipt from our branch for any payment against bill. Interest @ 2% p.m. or part thereof will be charged if bill is not paid on due date as per contract within 7 days from date of delivery of the goods.</li>
              </ul>
            </div>
            <div>
              <div class="totals-container">
                <div class="total-row subtotal-row">
                  <div class="total-label">Subtotal</div>
                  <div class="total-value">${currency(subtotal)}</div>
                </div>
                <div class="total-row gst-row">
                  <div class="total-label">GST (18%)</div>
                  <div class="total-value">${currency(gstAmount)}</div>
                </div>
                <div class="total-row grand-total-row">
                  <div class="total-label grand-total-label">GRAND TOTAL</div>
                  <div class="total-value grand-total-value">${currency(grandTotal)}</div>
                </div>
              </div>
              <div class="stamp-area">
                Company Stamp / Authorized Sign
              </div>
            </div>
          </section>

          <footer class="footer">
            <div class="footer-company">DIVYA LOGISTICS</div>
            <div class="footer-note">This is a computer generated invoice.</div>
          </footer>
        </div>
      </body>
      </html>
    `;
  };

  const selectedEntriesData = useMemo(
    () => entries.filter(e => selectedEntries.includes(e.id)),
    [entries, selectedEntries]
  );

  const invoiceTotal = useMemo(() => {
    const subtotal = selectedEntriesData.reduce((sum, e) => sum + e.totalRent, 0);
    const gst = subtotal * 0.18;
    return {
      subtotal,
      gst,
      grandTotal: subtotal + gst,
    };
  }, [selectedEntriesData]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.actionButton} onPress={toggleSelectAll}>
          {selectedEntries.length === availableEntries.length ? (
            <CheckSquare size={20} color={Colors.primary} />
          ) : (
            <Square size={20} color={Colors.text.secondary} />
          )}
          <Text style={styles.actionButtonText}>
            {selectedEntries.length === availableEntries.length ? 'Deselect All' : 'Select All'}
          </Text>
        </TouchableOpacity>

        {selectedEntries.length > 0 && (
          <TouchableOpacity style={styles.actionButton} onPress={handleClearSelection}>
            <Trash2 size={20} color={Colors.danger} />
            <Text style={[styles.actionButtonText, { color: Colors.danger }]}>Clear</Text>
        </TouchableOpacity>
        )}
      </View>

      <View style={styles.invoiceNumberContainer}>
        <Text style={styles.invoiceNumberLabel}>Invoice Number:</Text>
        <TextInput
          style={styles.invoiceNumberInput}
          value={invoiceNumber}
          onChangeText={setInvoiceNumber}
          placeholder="Enter invoice number"
          placeholderTextColor={Colors.text.light}
        />
      </View>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {availableEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <FileText size={64} color={Colors.text.light} />
            <Text style={styles.emptyText}>No unpaid entries</Text>
            <Text style={styles.emptySubtext}>All entries have been paid or there are no entries to invoice</Text>
          </View>
        ) : (
          <>
            {availableEntries.map((entry) => {
              const isSelected = selectedEntries.includes(entry.id);
              return (
                <TouchableOpacity
                  key={entry.id}
                  style={[styles.entryCard, isSelected && styles.entryCardSelected]}
                  onPress={() => toggleSelection(entry.id)}
                >
                  <View style={styles.cardHeader}>
                    {isSelected ? (
                      <CheckSquare size={24} color={Colors.primary} />
                    ) : (
                      <Square size={24} color={Colors.text.secondary} />
                    )}
                    <View style={styles.entryInfo}>
                      <Text style={styles.vehicleNumber}>{entry.vehicleNumber}</Text>
                      <Text style={styles.route}>{entry.fromPlace} → {entry.toPlace}</Text>
                      <Text style={styles.lrNo}>LR: {entry.lrNo}</Text>
                    </View>
                    <Text style={styles.amount}>₹{entry.totalRent.toFixed(2)}</Text>
              </View>
                  <View style={styles.cardFooter}>
                    <Text style={styles.date}>{new Date(entry.date).toLocaleDateString('en-IN')}</Text>
                    <Text style={styles.weight}>Weight: {entry.goodsWeight} Kg</Text>
            </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}
      </ScrollView>

      {selectedEntries.length > 0 && (
        <View style={styles.footer}>
          <View style={styles.totalInfo}>
            <Text style={styles.totalText}>
              {selectedEntries.length} {selectedEntries.length === 1 ? 'entry' : 'entries'} selected
            </Text>
            <Text style={styles.grandTotal}>Grand Total: ₹{invoiceTotal.grandTotal.toFixed(2)}</Text>
            </View>
          <View style={styles.footerButtons}>
            <TouchableOpacity style={[styles.generateButton, styles.pdfButton]} onPress={handleGeneratePDF}>
              <Download size={20} color="#FFFFFF" />
              <Text style={styles.generateButtonText}>Generate PDF</Text>
              </TouchableOpacity>
            </View>
          </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.background,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text.primary,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    gap: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text.secondary,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.text.light,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  invoiceNumberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  invoiceNumberLabel: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text.primary,
    marginRight: 12,
  },
  invoiceNumberInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: Colors.text.primary,
    backgroundColor: '#FFFFFF',
  },
  entryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  entryCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#EFF6FF',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  entryInfo: {
    flex: 1,
    gap: 4,
  },
  vehicleNumber: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  route: {
    fontSize: 14,
    color: Colors.text.primary,
    fontWeight: '500' as const,
  },
  lrNo: {
    fontSize: 13,
    color: Colors.text.secondary,
  },
  amount: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  date: {
    fontSize: 13,
    color: Colors.text.secondary,
  },
  weight: {
    fontSize: 13,
    color: Colors.text.secondary,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: 16,
    paddingBottom: 40,
  },
  totalInfo: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  totalText: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  grandTotal: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  generateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 8,
  },
  viewButton: {
    backgroundColor: Colors.primary,
  },
  shareButton: {
    backgroundColor: Colors.success,
  },
  pdfButton: {
    backgroundColor: Colors.danger,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
  previewOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    padding: 16,
    paddingTop: 60,
  },
  previewContent: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  previewTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.text.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  previewText: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: Colors.text.primary,
    lineHeight: 16,
  },
  previewActions: {
    flexDirection: 'row',
    gap: 12,
  },
  previewButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    backgroundColor: Colors.text.secondary,
  },
  pdfButton: {
    backgroundColor: Colors.danger,
  },
  previewButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
  },
});
